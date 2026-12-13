import { createHmac, timingSafeEqual } from 'node:crypto';
import { AppError } from '../http/app-error.js';

export type RazorpayConfig = { keyId: string; keySecret: string; webhookSecret?: string };
type RazorpayOrder = { id: string; amount: number; currency: string; receipt: string };

export function configuredRazorpay(env: { RAZORPAY_KEY_ID?: string | undefined; RAZORPAY_KEY_SECRET?: string | undefined; RAZORPAY_WEBHOOK_SECRET?: string | undefined }): RazorpayConfig | undefined {
  return env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET ? { keyId: env.RAZORPAY_KEY_ID, keySecret: env.RAZORPAY_KEY_SECRET, ...(env.RAZORPAY_WEBHOOK_SECRET ? { webhookSecret: env.RAZORPAY_WEBHOOK_SECRET } : {}) } : undefined;
}
export async function createRazorpayOrder(config: RazorpayConfig, amountInPaise: number, receipt: string): Promise<RazorpayOrder> {
  const authorization = Buffer.from(`${config.keyId}:${config.keySecret}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { Authorization: `Basic ${authorization}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: amountInPaise, currency: 'INR', receipt }) });
  if (!response.ok) throw new AppError(502, 'PAYMENT_PROVIDER_ERROR', 'Razorpay could not create a payment order');
  return response.json() as Promise<RazorpayOrder>;
}
export function verifyRazorpayPayment(config: RazorpayConfig, orderId: string, paymentId: string, signature: string): boolean { return secureEqual(sign(config.keySecret, `${orderId}|${paymentId}`), signature); }
export function verifyRazorpayWebhook(config: RazorpayConfig, payload: Buffer, signature: string): boolean { return config.webhookSecret !== undefined && secureEqual(sign(config.webhookSecret, payload), signature); }
function sign(secret: string, value: string | Buffer): string { return createHmac('sha256', secret).update(value).digest('hex'); }
function secureEqual(left: string, right: string): boolean { const a = Buffer.from(left); const b = Buffer.from(right); return a.length === b.length && timingSafeEqual(a, b); }
