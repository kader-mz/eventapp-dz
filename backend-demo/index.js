require('dotenv').config();
const express = require('express');
const cors = require('cors');

const STRIPE_KEY = process.env.STRIPE_SECRET_KEY;
if (!STRIPE_KEY) {
  console.warn('⚠️ STRIPE_SECRET_KEY not set. See backend-demo/.env.example');
}

const stripe = require('stripe')(STRIPE_KEY || '');
const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ ok: true, note: 'Backend demo for Stripe. POST /create-payment-intent' });
});

// Create & confirm a PaymentIntent in test mode (demo)
app.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'eur' } = req.body;
    if (!amount) return res.status(400).json({ error: 'amount is required (number)' });

    // amount in cents
    const amountCents = Math.round(Number(amount) * 100);

    // For demo we confirm immediately using Stripe test payment method pm_card_visa
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency,
      payment_method_types: ['card'],
      payment_method: 'pm_card_visa',
      confirm: true,
      description: 'Demo payment for EventHub',
    });

    res.json({
      success: true,
      id: paymentIntent.id,
      status: paymentIntent.status,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
    });
  } catch (err) {
    console.error('Stripe error:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => console.log(`Backend demo running on http://localhost:${PORT}`));
