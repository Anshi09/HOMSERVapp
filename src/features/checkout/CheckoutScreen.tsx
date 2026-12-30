import { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  ShieldCheck,
  Smartphone,
  Tag,
  Wallet,
} from 'lucide-react';
import { SubpageHeader } from '@/src/components/common/UI';
import { COUPONS } from '@/src/services/mock/seedData';
import { processTestPayment } from '@/src/services/payments/razorpayAdapter';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { PaymentMethodType } from '@/src/types';
import { calculatePriceBreakdown, formatINR, formatShortDate } from '@/src/utils/marketplace';

const METHODS: { id: PaymentMethodType; label: string; desc: string; Icon: typeof Smartphone }[] = [
  { id: 'upi', label: 'UPI (Test Mode)', desc: 'GPay, PhonePe, Paytm or BHIM via Razorpay', Icon: Smartphone },
  { id: 'card', label: 'Credit / Debit Card', desc: 'Secure hosted Razorpay checkout (no card stored)', Icon: CreditCard },
  { id: 'netbanking', label: 'Net Banking', desc: 'All major Indian banks supported', Icon: Landmark },
  { id: 'cash_after_service', label: 'Pay After Service', desc: 'Settle securely after job completion', Icon: Wallet },
];

export function CheckoutScreen({ bookingId }: { bookingId: string }) {
  const { bookings, recordVerifiedPayment, goBack, navigate } = useHomeServeStore();
  const booking = bookings.find((b) => b.id === bookingId);

  const [method, setMethod] = useState<PaymentMethodType>('upi');
  const [couponInput, setCouponInput] = useState(booking?.couponCode ?? '');
  const [appliedCoupon, setAppliedCoupon] = useState(booking?.couponCode ?? '');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paidRef, setPaidRef] = useState<string | null>(null);

  if (!booking) {
    return (
      <div className="space-y-4">
        <SubpageHeader title="Booking not found" onBack={goBack} />
      </div>
    );
  }

  const breakdown = calculatePriceBreakdown({
    baseAmount: booking.baseAmount,
    additionalCharges: booking.additionalCharges,
    couponCode: appliedCoupon,
    coupons: COUPONS,
  });

  const handlePay = async () => {
    setError(null);
    setProcessing(true);
    try {
      const res = await processTestPayment({
        bookingId: booking.id,
        amount: breakdown.totalAmount,
        method,
      });
      if (!res.verified) {
        setError('Payment verification failed. Please retry.');
        return;
      }
      recordVerifiedPayment({
        bookingId: booking.id,
        method,
        referenceId: res.paymentId,
        amount: breakdown.totalAmount,
        couponCode: breakdown.discountAmount > 0 ? appliedCoupon : undefined,
        discountAmount: breakdown.discountAmount,
        gstAmount: breakdown.gstAmount,
      });
      setPaidRef(res.paymentId);
    } catch {
      setError('Unable to reach test payment adapter. Try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (paidRef) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center animate-fade-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-[#0F766E]">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-[#0F172A]">
          {method === 'cash_after_service' ? 'Pay After Service Confirmed' : 'Payment Verified'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {formatINR(breakdown.totalAmount)} recorded for booking{' '}
          <span className="font-mono font-semibold">{booking.id}</span>.
        </p>
        <p className="mt-1 font-mono text-xs text-slate-500">
          Ref: {paidRef} · Razorpay Test Mode
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => navigate({ view: 'booking-detail', bookingId: booking.id })}
            className="min-h-[44px] rounded-xl bg-[#2563EB] px-5 text-xs font-semibold text-white"
          >
            View booking
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'payment-history' })}
            className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-700"
          >
            Payment history
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <SubpageHeader
        title="Checkout"
        subtitle={`Booking ${booking.id} · Razorpay Test Mode`}
        onBack={goBack}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
            <span className="font-bold">Test mode adapter active:</span> No real money is charged.
            HomeServe never stores card numbers or UPI PINs on your device. Live payments must be verified via signed backend webhooks.
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-[#0F172A]">Select payment method</h2>
            <div className="mt-3 space-y-2.5">
              {METHODS.map(({ id, label, desc, Icon }) => {
                const active = method === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMethod(id)}
                    className={`flex w-full items-center gap-3.5 rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        active ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-[#0F172A]">{label}</span>
                      <span className="block text-xs text-slate-500">{desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-[#0F172A]">Apply coupon</h2>
            <div className="mt-2.5 flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter FIRST150, CLEAN15 or SUMMER100"
                  className="h-11 w-full rounded-xl border border-slate-300 pr-3 pl-9 font-mono text-xs uppercase"
                />
              </div>
              <button
                type="button"
                onClick={() => setAppliedCoupon(couponInput.trim().toUpperCase())}
                className="min-h-[44px] rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white"
              >
                Apply
              </button>
            </div>
            {breakdown.couponError && (
              <p className="mt-1.5 text-xs text-rose-600">{breakdown.couponError}</p>
            )}
            {breakdown.discountAmount > 0 && (
              <p className="mt-1.5 text-xs font-semibold text-[#0F766E]">
                Saved {formatINR(breakdown.discountAmount)} with {appliedCoupon}
              </p>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A]">Booking summary</h2>
            <div className="mt-2 border-b border-slate-100 pb-3 text-xs text-slate-600">
              <p className="font-bold text-[#0F172A]">{booking.serviceTitle}</p>
              <p className="mt-0.5">{booking.professionalName}</p>
              <p className="mt-0.5 tabular-nums">
                {formatShortDate(booking.scheduledDate)} · {booking.timeSlot}
              </p>
            </div>

            <dl className="mt-3 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="text-slate-600">Service amount</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(breakdown.baseAmount)}</dd>
              </div>
              {breakdown.additionalCharges > 0 && (
                <div className="flex justify-between">
                  <dt className="text-slate-600">Additional charges</dt>
                  <dd className="font-semibold text-[#0F172A]">
                    {formatINR(breakdown.additionalCharges)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate-600">Platform fee</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(breakdown.platformFee)}</dd>
              </div>
              {breakdown.discountAmount > 0 && (
                <div className="flex justify-between text-[#0F766E]">
                  <dt>Discount</dt>
                  <dd className="font-semibold">−{formatINR(breakdown.discountAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate-600">GST (18%)</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(breakdown.gstAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-[#0F172A]">
                <dt>Total payable</dt>
                <dd>{formatINR(breakdown.totalAmount)}</dd>
              </div>
            </dl>

            {error && (
              <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={processing}
              onClick={handlePay}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:bg-blue-400"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying payment...
                </>
              ) : method === 'cash_after_service' ? (
                'Confirm Pay After Service'
              ) : (
                `Pay ${formatINR(breakdown.totalAmount)} (Test Mode)`
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
              Protected by signed server-side verification
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
