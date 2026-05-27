
cat > /home/claude/restaurant-app/frontend/src/context/CartContext.tsx << 'TSEOF'
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { CartItem, MenuItem } from '../types';

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: { menuItem: MenuItem; quantity?: number; notes?: string } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' };

interface CartContextType {
  items: CartItem[];
  addItem: (menuItem: MenuItem, quantity?: number, notes?: string) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { menuItem, quantity = 1, notes } = action.payload;
      const existing = state.items.find(i => i.menuItem.id === menuItem.id);
      if (existing) {
        return { items: state.items.map(i => i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + quantity } : i) };
      }
      return { items: [...state.items, { menuItem, quantity, notes }] };
    }
    case 'REMOVE_ITEM':
      return { items: state.items.filter(i => i.menuItem.id !== action.payload) };
    case 'UPDATE_QUANTITY':
      return {
        items: action.payload.quantity <= 0
          ? state.items.filter(i => i.menuItem.id !== action.payload.id)
          : state.items.map(i => i.menuItem.id === action.payload.id ? { ...i, quantity: action.payload.quantity } : i),
      };
    case 'CLEAR_CART':
      return { items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const addItem = useCallback((menuItem: MenuItem, quantity = 1, notes?: string) =>
    dispatch({ type: 'ADD_ITEM', payload: { menuItem, quantity, notes } }), []);
  const removeItem = useCallback((id: string) => dispatch({ type: 'REMOVE_ITEM', payload: id }), []);
  const updateQuantity = useCallback((id: string, quantity: number) =>
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } }), []);
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR_CART' }), []);

  const totalItems = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = state.items.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items: state.items, addItem, removeItem, updateQuantity, clearCart, totalItems, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
TSEOF

echo "contexts done"