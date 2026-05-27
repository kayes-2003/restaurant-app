
cat > /home/claude/restaurant-app/frontend/src/hooks/useOrders.ts << 'TSEOF'
import { useState, useEffect, useCallback } from 'react';
import { orderApi } from '../services/api';
import { Order } from '../types';
import { useSocket } from './useSocket';

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { on } = useSocket();

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderApi.list();
      setOrders(res.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    const unsubscribe = on('order:status_updated', ({ orderId, status }: any) => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    });
    return unsubscribe;
  }, [on]);

  const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status));
  const pastOrders = orders.filter(o => ['delivered', 'cancelled'].includes(o.status));

  return { orders, activeOrders, pastOrders, loading, error, refresh: fetchOrders };
}
TSEOF

echo "hooks done"