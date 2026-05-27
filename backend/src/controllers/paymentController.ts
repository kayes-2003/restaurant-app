
tee /home/claude/restaurant-app/backend/src/controllers/paymentController.ts > /dev/null << 'EOF'
import { Request, Response } from 'express';
import { stripe, createCheckoutSession } from '../services/stripeService';
import { supabaseAdmin } from '../services/supabaseAdmin';
import Stripe from 'stripe';

export async function createSession(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const { orderId } = req.body;
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(quantity, unit_price, menu_items(name, image_url))')
      .eq('id', orderId)
      .eq('customer_id', user.id)
      .single();
    if (error || !order) { res.status(404).json({ error: 'Order not found' }); return; }
    if (order.payment_status === 'paid') { res.status(400).json({ error: 'Already paid' }); return; }
    const lineItems = order.order_items.map((item: any) => ({
      name: item.menu_items.name,
      price: item.unit_price,
      quantity: item.quantity,
      imageUrl: item.menu_items.image_url,
    }));
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const session = await createCheckoutSession({
      orderId,
      customerId: user.id,
      customerEmail: user.email,
      lineItems,
      successUrl: `${frontendUrl}/order-success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${frontendUrl}/cart`,
    });
    await supabaseAdmin.from('orders').update({ stripe_session_id: session.id }).eq('id', orderId);
    res.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function handleWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    res.status(400).json({ error: `Webhook Error: ${err.message}` }); return;
  }
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await supabaseAdmin.from('orders').update({
        payment_status: 'paid',
        status: 'confirmed',
        stripe_payment_id: session.payment_intent as string,
      }).eq('id', orderId);
    }
  }
  if (event.type === 'checkout.session.expired') {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await supabaseAdmin.from('orders').update({ status: 'cancelled' }).eq('id', orderId);
    }
  }
  res.json({ received: true });
}
EOF

