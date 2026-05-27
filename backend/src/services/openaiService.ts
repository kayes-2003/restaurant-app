// cat > /home/claude/restaurant-app/backend/src/services/openaiService.ts << 'TSEOF'
import OpenAI from 'openai';
import { supabaseAdmin } from './supabaseAdmin';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ----------------------------------------------------------------
// Types
// ----------------------------------------------------------------
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface MenuItemContext {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  is_available: boolean;
  is_vegetarian: boolean;
  is_spicy: boolean;
  tags: string[];
  prep_time_min: number | null;
}

export interface CustomerContext {
  customerId: string;
  customerName: string;
  favoriteItems: MenuItemContext[];
  activeOrderStatus?: string | null;
  activeOrderId?: string | null;
}

export interface ChatRequest {
  messages: ChatMessage[];
  customerContext: CustomerContext;
  menuItems: MenuItemContext[];
}

export interface ChatResponse {
  reply: string;
  updatedMessages: ChatMessage[];
}

// ----------------------------------------------------------------
// Build the restaurant system prompt
// ----------------------------------------------------------------
function buildSystemPrompt(
  customerContext: CustomerContext,
  menuItems: MenuItemContext[]
): string {
  const availableItems = menuItems.filter((item) => item.is_available);

  const menuByCategory = availableItems.reduce(
    (acc: Record<string, MenuItemContext[]>, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {}
  );

  const menuText = Object.entries(menuByCategory)
    .map(([category, items]) => {
      const itemList = items
        .map(
          (item) =>
            `  - ${item.name} ($${item.price.toFixed(2)})` +
            (item.description ? `: ${item.description}` : '') +
            (item.is_vegetarian ? ' [Vegetarian]' : '') +
            (item.is_spicy ? ' [Spicy]' : '') +
            (item.prep_time_min ? ` | Prep: ~${item.prep_time_min} min` : '')
        )
        .join('\n');
      return `**${category}**\n${itemList}`;
    })
    .join('\n\n');

  const favoritesText =
    customerContext.favoriteItems.length > 0
      ? customerContext.favoriteItems
          .map((f) => `  - ${f.name} (${f.category}, $${f.price.toFixed(2)})`)
          .join('\n')
      : '  None saved yet.';

  const orderStatusText = customerContext.activeOrderId
    ? `The customer currently has an active order (ID: ${customerContext.activeOrderId.slice(0, 8)}...) with status: **${customerContext.activeOrderStatus}**.`
    : 'The customer has no active orders right now.';

  return `You are "Bella", a warm and knowledgeable AI assistant for **Bella Cucina** — an authentic Italian-Mediterranean restaurant.

Your personality:
- Friendly, welcoming, and enthusiastic about food
- Knowledgeable about ingredients, allergens, and preparation methods
- Concise but helpful — keep responses under 150 words unless a longer explanation is truly needed
- Always suggest items that match the customer's known preferences when relevant

RESTAURANT INFORMATION:
- Name: Bella Cucina
- Cuisine: Italian-Mediterranean fusion
- Hours: Mon–Thu 11am–10pm | Fri–Sat 11am–11pm | Sun 12pm–9pm
- Phone: +1 (555) 234-5678
- Address: 42 Olive Street, Downtown
- Delivery radius: 5 miles | Delivery fee: $3.99 (free over $40)
- Minimum order: $15

CURRENT MENU:
${menuText}

CUSTOMER PROFILE:
- Name: ${customerContext.customerName || 'Valued Customer'}
- Favorite Items:
${favoritesText}

ORDER STATUS:
${orderStatusText}

GUIDELINES:
1. When asked for recommendations, prioritize items similar to the customer's favorites.
2. If asked about order status, relay the status information above clearly.
3. If you don't know something specific (e.g., exact allergen details not provided), say so honestly and suggest calling the restaurant.
4. Never make up menu items, prices, or information not provided above.
5. If a customer wants to place an order, direct them to the Menu page.
6. Respond in the same language the customer uses.`;
}

// ----------------------------------------------------------------
// Main chat function
// ----------------------------------------------------------------
export async function chat(req: ChatRequest): Promise<ChatResponse> {
  const { messages, customerContext, menuItems } = req;

  const systemPrompt = buildSystemPrompt(customerContext, menuItems);

  // Build message history — system prompt always first, then conversation
  const fullMessages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: fullMessages,
    max_tokens: 500,
    temperature: 0.7,
    presence_penalty: 0.1,
    frequency_penalty: 0.1,
  });

  const assistantMessage = response.choices[0]?.message?.content;

  if (!assistantMessage) {
    throw new Error('No response from OpenAI');
  }

  const updatedMessages: ChatMessage[] = [
    ...messages,
    { role: 'assistant', content: assistantMessage },
  ];

  return {
    reply: assistantMessage,
    updatedMessages,
  };
}

// ----------------------------------------------------------------
// Fetch customer context from Supabase
// ----------------------------------------------------------------
export async function getCustomerContext(
  customerId: string
): Promise<CustomerContext> {
  // Fetch profile
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('full_name')
    .eq('id', customerId)
    .single();

  // Fetch favorites with menu item details
  const { data: favorites } = await supabaseAdmin
    .from('favorites')
    .select(
      `
      menu_item_id,
      menu_items (
        id, name, description, price, is_available,
        is_vegetarian, is_spicy, tags, prep_time_min,
        categories (name)
      )
    `
    )
    .eq('customer_id', customerId);

  // Fetch most recent active order
  const { data: activeOrder } = await supabaseAdmin
    .from('orders')
    .select('id, status')
    .eq('customer_id', customerId)
    .not('status', 'in', '("delivered","cancelled")')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const favoriteItems: MenuItemContext[] = (favorites || [])
    .filter((f: any) => f.menu_items)
    .map((f: any) => ({
      id: f.menu_items.id,
      name: f.menu_items.name,
      description: f.menu_items.description,
      price: f.menu_items.price,
      category: f.menu_items.categories?.name ?? 'Uncategorized',
      is_available: f.menu_items.is_available,
      is_vegetarian: f.menu_items.is_vegetarian,
      is_spicy: f.menu_items.is_spicy,
      tags: f.menu_items.tags ?? [],
      prep_time_min: f.menu_items.prep_time_min,
    }));

  return {
    customerId,
    customerName: profile?.full_name || 'Valued Customer',
    favoriteItems,
    activeOrderStatus: activeOrder?.status ?? null,
    activeOrderId: activeOrder?.id ?? null,
  };
}

// ----------------------------------------------------------------
// Fetch full menu for context
// ----------------------------------------------------------------
export async function getMenuContext(): Promise<MenuItemContext[]> {
  const { data: items, error } = await supabaseAdmin
    .from('menu_items')
    .select(
      `
      id, name, description, price, is_available,
      is_vegetarian, is_spicy, tags, prep_time_min,
      categories (name)
    `
    )
    .eq('is_available', true)
    .order('sort_order');

  if (error) throw error;

  return (items || []).map((item: any) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    price: item.price,
    category: item.categories?.name ?? 'Uncategorized',
    is_available: item.is_available,
    is_vegetarian: item.is_vegetarian,
    is_spicy: item.is_spicy,
    tags: item.tags ?? [],
    prep_time_min: item.prep_time_min,
  }));
}

// ----------------------------------------------------------------
// Persist chat session to Supabase
// ----------------------------------------------------------------
export async function persistChatSession(
  customerId: string,
  messages: ChatMessage[]
): Promise<void> {
  const { data: existing } = await supabaseAdmin
    .from('chat_sessions')
    .select('id')
    .eq('customer_id', customerId)
    .single();

  // Keep last 50 messages to avoid bloat
  const trimmedMessages = messages.slice(-50);

  if (existing) {
    await supabaseAdmin
      .from('chat_sessions')
      .update({ messages: trimmedMessages })
      .eq('customer_id', customerId);
  } else {
    await supabaseAdmin
      .from('chat_sessions')
      .insert({ customer_id: customerId, messages: trimmedMessages });
  }
}

// ----------------------------------------------------------------
// Load existing chat history for a customer
// ----------------------------------------------------------------
export async function loadChatHistory(
  customerId: string
): Promise<ChatMessage[]> {
  const { data } = await supabaseAdmin
    .from('chat_sessions')
    .select('messages')
    .eq('customer_id', customerId)
    .single();

  return (data?.messages as ChatMessage[]) || [];
}
TSEOF