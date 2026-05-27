
tee /home/claude/restaurant-app/backend/src/controllers/orderController.ts > /dev/null << 'EOF'
import { Request, Response } from 'express';
import { supabaseAdmin } from '../services/supabaseAdmin';

export async function getOrders(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    let query = supabaseAdmin
      .from('orders')
      .select('*, order_items(*, menu_items(name, image_url))')
      .order('created_at', { ascending: false });
    if (user.role !== 'admin') query = query.eq('customer_id', user.id);
    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getOrder(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*, menu_items(id, name, image_url, price)), order_status_history(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    if (!data) { res.status(404).json({ error: 'Order not found' }); return; }
    if (user.role !== 'admin' && data.customer_id !== user.id) {
      res.status(403).json({ error: 'Forbidden' }); return;
    }
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateOrderStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status, estimated_time } = req.body;
    const validStatuses = ['pending','confirmed','preparing','ready','out_for_delivery','delivered','cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid status' }); return;
    }
    const updateData: any = { status };
    if (estimated_time !== undefined) updateData.estimated_time = estimated_time;
    const { data, error } = await supabaseAdmin.from('orders').update(updateData).eq('id', id).select().single();
    if (error) throw error;
    // Emit via socket — the socket handler will pick this up
    const io = (req as any).app.get('io');
    if (io) {
      io.to(`order:${id}`).emit('order:status_updated', { orderId: id, status, estimatedTime: estimated_time });
      io.to('admin:orders').emit('order:status_updated', { orderId: id, status, order: data });
    }
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createOrder(req: Request, res: Response) {
  try {
    const customerId = (req as any).user.id;
    const { items, delivery_address, notes, delivery_fee = 3.99 } = req.body;
    if (!items?.length) { res.status(400).json({ error: 'Order must have items' }); return; }
    const itemIds = items.map((i: any) => i.menu_item_id);
    const { data: menuItems } = await supabaseAdmin.from('menu_items').select('id, price, is_available').in('id', itemIds);
    const itemMap = new Map((menuItems || []).map((m: any) => [m.id, m]));
    let subtotal = 0;
    const orderItemsData = items.map((item: any) => {
      const menuItem = itemMap.get(item.menu_item_id);
      if (!menuItem || !menuItem.is_available) throw new Error(`Item ${item.menu_item_id} unavailable`);
      const unitPrice = menuItem.price;
      subtotal += unitPrice * item.quantity;
      return { menu_item_id: item.menu_item_id, quantity: item.quantity, unit_price: unitPrice, notes: item.notes };
    });
    const tax = parseFloat((subtotal * 0.08).toFixed(2));
    const totalAmount = parseFloat((subtotal + tax + delivery_fee).toFixed(2));
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .insert({ customer_id: customerId, subtotal, tax, delivery_fee, total_amount: totalAmount, delivery_address, notes })
      .select()
      .single();
    if (error) throw error;
    const orderItemsWithOrder = orderItemsData.map((i: any) => ({ ...i, order_id: order.id }));
    await supabaseAdmin.from('order_items').insert(orderItemsWithOrder);
    const io = (req as any).app.get('io');
    if (io) io.to('admin:orders').emit('order:new', { order });
    res.status(201).json(order);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
EOF

