
tee /home/claude/restaurant-app/frontend/src/types/index.ts > /dev/null << 'EOF'
export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: 'customer' | 'admin';
  address: string | null;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
}

export interface MenuItem {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  is_vegetarian: boolean;
  is_spicy: boolean;
  prep_time_min: number | null;
  calories: number | null;
  tags: string[];
  sort_order: number;
  categories?: Category;
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  notes: string | null;
  menu_items?: Pick<MenuItem, 'name' | 'image_url' | 'price'>;
}

export interface Order {
  id: string;
  customer_id: string;
  status: OrderStatus;
  total_amount: number;
  subtotal: number;
  tax: number;
  delivery_fee: number;
  delivery_address: string | null;
  notes: string | null;
  stripe_session_id: string | null;
  stripe_payment_id: string | null;
  payment_status: PaymentStatus;
  estimated_time: number | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  cta_text: string | null;
  cta_link: string | null;
  image_url: string | null;
  bg_color: string;
  text_color: string;
  is_active: boolean;
  priority: number;
  expires_at: string | null;
}

export interface Review {
  id: string;
  customer_id: string;
  menu_item_id: string | null;
  order_id: string | null;
  rating: number;
  comment: string | null;
  is_visible: boolean;
  created_at: string;
  menu_items?: Pick<MenuItem, 'name' | 'image_url'>;
}

export interface Favorite {
  id: string;
  customer_id: string;
  menu_item_id: string;
  menu_items?: MenuItem;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
EOF

echo "types done"