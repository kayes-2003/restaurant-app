
cat > /home/claude/restaurant-app/frontend/src/hooks/useSocket.ts << 'TSEOF'
import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

let socketInstance: Socket | null = null;

export function useSocket() {
  const { session } = useAuth();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!session?.access_token) return;

    if (!socketInstance) {
      socketInstance = io(SOCKET_URL, {
        auth: { token: session.access_token },
        transports: ['websocket'],
      });
    }

    socketRef.current = socketInstance;

    return () => {
      // Don't disconnect on unmount — keep shared connection alive
    };
  }, [session?.access_token]);

  const subscribeToOrder = useCallback((orderId: string) => {
    socketRef.current?.emit('order:subscribe', orderId);
  }, []);

  const unsubscribeFromOrder = useCallback((orderId: string) => {
    socketRef.current?.emit('order:unsubscribe', orderId);
  }, []);

  const on = useCallback((event: string, handler: (...args: any[]) => void) => {
    socketRef.current?.on(event, handler);
    return () => { socketRef.current?.off(event, handler); };
  }, []);

  return { socket: socketRef.current, subscribeToOrder, unsubscribeFromOrder, on };
}
TSEOF

