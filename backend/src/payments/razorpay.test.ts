import { describe, expect, it } from 'vitest';
import { verifyRazorpayPayment, verifyRazorpayWebhook } from './razorpay.js';
import { createHmac } from 'node:crypto';

const config = { keyId: 'key', keySecret: 'payment-secret', webhookSecret: 'webhook-secret' };

describe('Razorpay verification', () => {
  it('accepts only the payment signature made from the server secret', () => {
    const signature = createHmac('sha256', config.keySecret).update('order_1|pay_1').digest('hex');
    expect(verifyRazorpayPayment(config, 'order_1', 'pay_1', signature)).toBe(true);
    expect(verifyRazorpayPayment(config, 'order_1', 'pay_1', 'not-a-signature')).toBe(false);
  });
  it('accepts only a valid webhook signature', () => {
    const payload = Buffer.from('{"event":"payment.captured"}');
    const signature = createHmac('sha256', config.webhookSecret).update(payload).digest('hex');
    expect(verifyRazorpayWebhook(config, payload, signature)).toBe(true);
    expect(verifyRazorpayWebhook(config, payload, 'not-a-signature')).toBe(false);
  });
});
