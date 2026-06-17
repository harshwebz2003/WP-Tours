import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { createIntent, stripeWebhook, getPaymentHistory } from './payments.controller';

const router = Router();

// POST /api/payments/webhook — Stripe webhook (raw body, no auth)
router.post('/webhook', stripeWebhook);

// POST /api/payments/intent — Create PaymentIntent
router.post('/intent', authenticate, createIntent);

// GET /api/payments/history — Payment history
router.get('/history', authenticate, getPaymentHistory);

export default router;
