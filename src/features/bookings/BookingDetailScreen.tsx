import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { BookingStatusText, ProAvatar, SubpageHeader } from '@/src/components/common/UI';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import {
  formatINR,
  formatShortDate,
  getCancellationPolicy,
  getNextDates,
} from '@/src/utils/marketplace';

export function BookingDetailScreen({ bookingId }: { bookingId: string }) {
  const {
    bookings,
    professionals,
    rescheduleBooking,
    cancelBooking,
    markBookingCompleted,
    goBack,
    navigate,
  } = useHomeServeStore();

  const booking = bookings.find((b) => b.id === bookingId);
  const [showReschedule, setShowReschedule] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const dateOptions = getNextDates(7);
  const [newDate, setNewDate] = useState(booking?.scheduledDate ?? dateOptions[1].iso);
  const [newSlot, setNewSlot] = useState(booking?.timeSlot ?? '10:00 AM');
  const [cancelReason, setCancelReason] = useState('Plans changed');
  const [actionError, setActionError] = useState<string | null>(null);

  if (!booking) {
    return (
      <div className="space-y-4">
        <SubpageHeader title="Booking not found" onBack={goBack} />
      </div>
    );
  }

  const pro = professionals.find((p) => p.id === booking.professionalId);
  const slots = pro?.availabilitySlots ?? ['09:00 AM', '11:30 AM', '02:30 PM', '05:00 PM'];
  const policy = getCancellationPolicy(booking.status);

  const handleReschedule = () => {
    setActionError(null);
    const res = rescheduleBooking(booking.id, newDate, newSlot);
    if (!res.ok) {
      setActionError(res.error ?? 'Could not reschedule');
      return;
    }
    setShowReschedule(false);
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <SubpageHeader
        title={`Booking ${booking.id}`}
        subtitle={booking.serviceTitle}
        onBack={goBack}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Core Summary */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <BookingStatusText status={booking.status} />
              <span className="text-xs font-medium capitalize text-slate-500">
                Payment: {booking.paymentStatus}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3.5">
              <ProAvatar
                name={booking.professionalName}
                initials={booking.professionalInitials}
                photoUrl={booking.professionalPhoto}
                tone={booking.professionalTone}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-[#0F172A]">{booking.serviceTitle}</h2>
                <p className="text-xs text-slate-600">{booking.professionalName}</p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  {formatShortDate(booking.scheduledDate)} · {booking.timeSlot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ view: 'chat', bookingId: booking.id })}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
              >
                <MessageSquare className="h-4 w-4" />
                Chat
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
              <span>{booking.addressSummary}</span>
            </div>

            {booking.recurringDates && booking.recurringDates.length > 1 && (
              <div className="mt-3 rounded-xl bg-teal-50/70 p-3 text-xs text-slate-700">
                <p className="font-semibold text-[#0F766E] capitalize">
                  {booking.recurrence} schedule dates
                </p>
                <p className="mt-0.5 tabular-nums">
                  {booking.recurringDates.map((d) => formatShortDate(d)).join(' · ')}
                </p>
              </div>
            )}
          </section>

          {/* Arrival OTP */}
          {booking.status !== 'completed' && booking.status !== 'cancelled' && (
            <section className="flex items-center justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50/70 p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A]">Arrival verification OTP</h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Share this 4-digit code only after the professional reaches your home.
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-xl bg-white px-4 py-2 font-mono text-xl font-extrabold tracking-widest text-[#0F766E] shadow-sm tabular-nums">
                {booking.arrivalOtp}
              </span>
            </section>
          )}

          {/* Timeline */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-[#0F172A]">Booking timeline</h3>
            <ol className="mt-4 space-y-4">
              {booking.timeline.map((ev) => (
                <li key={ev.id} className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      ev.completed ? 'bg-[#0F766E] text-white' : 'border-2 border-slate-300 bg-white'
                    }`}
                  >
                    {ev.completed && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-xs font-bold ${
                          ev.completed ? 'text-[#0F172A]' : 'text-slate-500'
                        }`}
                      >
                        {ev.label}
                      </p>
                      <span className="shrink-0 text-[11px] text-slate-400">{ev.timestamp}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{ev.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Actions & Billing */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-[#0F172A]">Payment summary</h3>
            <dl className="mt-3 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="text-slate-600">Base amount</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(booking.baseAmount)}</dd>
              </div>
              {booking.additionalCharges > 0 && (
                <div className="flex justify-between">
                  <dt className="text-slate-600">Additional charges</dt>
                  <dd className="font-semibold text-[#0F172A]">
                    {formatINR(booking.additionalCharges)}
                  </dd>
                </div>
              )}
              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-[#0F766E]">
                  <dt>Discount ({booking.couponCode})</dt>
                  <dd className="font-semibold">−{formatINR(booking.discountAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate-600">GST</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(booking.gstAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm font-extrabold text-[#0F172A]">
                <dt>Total</dt>
                <dd>{formatINR(booking.totalAmount)}</dd>
              </div>
            </dl>

            {booking.paymentStatus === 'unpaid' && booking.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => navigate({ view: 'checkout', bookingId: booking.id })}
                className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <CreditCard className="h-4 w-4" />
                Proceed to Checkout
              </button>
            )}
          </div>

          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-[#0F172A]">Manage booking</h3>
            <p className="text-[11px] text-slate-500">{policy.feeLabel}</p>

            {(booking.status === 'pending' || booking.status === 'confirmed') && (
              <button
                type="button"
                onClick={() => markBookingCompleted(booking.id)}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] text-xs font-semibold text-white hover:bg-[#0D9488]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm Service Completed
              </button>
            )}

            {booking.status === 'completed' && !booking.reviewed && (
              <button
                type="button"
                onClick={() =>
                  navigate({ view: 'reviews', mode: 'write', bookingId: booking.id })
                }
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-xs font-semibold text-white"
              >
                <Star className="h-4 w-4" />
                Rate & Review Professional
              </button>
            )}

            {policy.canReschedule && (
              <button
                type="button"
                onClick={() => {
                  setShowReschedule((v) => !v);
                  setShowCancel(false);
                }}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <CalendarClock className="h-4 w-4" />
                Reschedule Slot
              </button>
            )}

            {showReschedule && (
              <div className="space-y-2.5 rounded-xl bg-slate-50 p-3">
                <select
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                >
                  {dateOptions.map((d) => (
                    <option key={d.iso} value={d.iso}>
                      {d.label} — {formatShortDate(d.iso)}
                    </option>
                  ))}
                </select>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                >
                  {slots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {actionError && <p className="text-xs text-rose-700">{actionError}</p>}
                <button
                  type="button"
                  onClick={handleReschedule}
                  className="min-h-[38px] w-full rounded-lg bg-[#2563EB] text-xs font-semibold text-white"
                >
                  Confirm New Slot
                </button>
              </div>
            )}

            {policy.canCancel && (
              <button
                type="button"
                onClick={() => {
                  setShowCancel((v) => !v);
                  setShowReschedule(false);
                }}
                className="flex min-h-[42px] w-full items-center justify-center rounded-xl border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                Cancel Booking
              </button>
            )}

            {showCancel && (
              <div className="space-y-2.5 rounded-xl bg-rose-50/70 p-3">
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Reason for cancellation"
                  className="h-10 w-full rounded-lg border border-rose-200 bg-white px-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    cancelBooking(booking.id, cancelReason);
                    setShowCancel(false);
                  }}
                  className="min-h-[38px] w-full rounded-lg bg-rose-600 text-xs font-semibold text-white"
                >
                  Confirm Cancellation
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate({ view: 'complaints', bookingId: booking.id })}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A]"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Need help or raise a complaint
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
