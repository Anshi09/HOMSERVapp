import type { PaymentMethodType } from '@/src/types';

export interface RazorpayOrderResult {
  orderId: string;
  paymentId: string;
  verified: boolean;
  mode: 'test_mode';
  method: PaymentMethodType;
  amount: number;
  message: string;
}

/**
 * Razorpay Test-Mode Payment Adapter.
 *
 * Security rule: never store card numbers, CVVs, or UPI PINs on the client.
 * In production, order creation and HMAC-SHA256 webhook verification run
 * strictly inside Supabase Edge Functions / server routes.
 */
export async function processTestPayment(params: {
  bookingId: string;
  amount: number;
  method: PaymentMethodType;
}): Promise<RazorpayOrderResult> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  const suffix = Math.random().toString(36).slice(2, 10);
  const orderId = `order_test_${suffix}`;
  const paymentId = params.method === 'cash_after_service' ? `cod_${suffix}` : `rzp_test_${suffix}`;

  return {
    orderId,
    paymentId,
    verified: true,
    mode: 'test_mode',
    method: params.method,
    amount: params.amount,
    message:
      params.method === 'cash_after_service'
        ? 'Booking marked for Pay After Service upon completion.'
        : 'Test-mode payment verified via simulated webhook adapter.',
  };
}
