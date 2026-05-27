
tee /home/claude/restaurant-app/backend/src/sockets/orderSocket.ts > /dev/null << 'EOF'
import { Server, Socket } from 'socket.io';
import { supabaseAdmin } from '../services/supabaseAdmin';

export function registerOrderSockets(io: Server) {
  io.on('connection', async (socket: Socket) => {
    const token = socket.handshake.auth?.token;

    if (!token) { socket.disconnect(); return; }

    // Verify token
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !user) { socket.disconnect(); return; }

    const { data: profile } = await supabaseAdmin
      .from('profiles').select('role').eq('id', user.id).single();

    const role = profile?.role || 'customer';
    console.log(`Socket connected: ${user.id} (${role})`);

    // Admin joins the admin room to receive all order events
    if (role === 'admin') {
      socket.join('admin:orders');
    }

    // Customer: join specific order rooms
    socket.on('order:subscribe', (orderId: string) => {
      socket.join(`order:${orderId}`);
    });

    socket.on('order:unsubscribe', (orderId: string) => {
      socket.leave(`order:${orderId}`);
    });

    // Admin: manually emit order status update (alternative to REST)
    socket.on('admin:update_order_status', async ({ orderId, status, estimatedTime }) => {
      if (role !== 'admin') return;
      const validStatuses = ['pending','confirmed','preparing','ready','out_for_delivery','delivered','cancelled'];
      if (!validStatuses.includes(status)) return;
      const updateData: any = { status };
      if (estimatedTime !== undefined) updateData.estimated_time = estimatedTime;
      await supabaseAdmin.from('orders').update(updateData).eq('id', orderId);
      io.to(`order:${orderId}`).emit('order:status_updated', { orderId, status, estimatedTime });
      io.to('admin:orders').emit('order:status_updated', { orderId, status, estimatedTime });
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${user.id}`);
    });
  });
}
EOF

echo "sockets done"