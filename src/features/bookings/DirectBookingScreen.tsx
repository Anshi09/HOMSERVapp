import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, MapPin, Plus, Repeat, Tag } from 'lucide-react';
import { ProAvatar, SubpageHeader, VerifiedLabel } from '@/src/components/common/UI';
import { COUPONS, SERVICES } from '@/src/services/mock/seedData';
import { addressSchema } from '@/src/schemas/validation';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { RecurrenceFrequency, SavedAddress } from '@/src/types';
import {
  calculatePriceBreakdown,
  filterAndSortProfessionals,
  formatINR,
  formatShortDate,
  generateRecurringDates,
  getNextDates,
  hasSlotConflict,
} from '@/src/utils/marketplace';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DirectBookingScreen({
  initialServiceId,
  initialProfessionalId,
}: {
  initialServiceId?: string;
  initialProfessionalId?: string;
}) {
  const {
    selectedCity,
    professionals,
    addresses,
    bookings,
    addAddress,
    createDirectBooking,
    goBack,
    navigate,
  } = useHomeServeStore();

  const defaultService =
    SERVICES.find((s) => s.id === initialServiceId) ??
    SERVICES.find((s) =>
      initialProfessionalId
        ? professionals
            .find((p) => p.id === initialProfessionalId)
            ?.categories.includes(s.categoryId)
        : true
    ) ??
    SERVICES[0];

  const [serviceId, setServiceId] = useState(defaultService.id);
  const service = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

  const eligiblePros = useMemo(() => {
    const cityMatches = filterAndSortProfessionals(professionals, {
      city: selectedCity,
      categoryId: service.categoryId,
      sortBy: 'rating',
    });
    return cityMatches.length > 0
      ? cityMatches
      : filterAndSortProfessionals(professionals, {
          categoryId: service.categoryId,
          sortBy: 'rating',
        });
  }, [professionals, selectedCity, service.categoryId]);

  const [professionalId, setProfessionalId] = useState(
    initialProfessionalId && eligiblePros.some((p) => p.id === initialProfessionalId)
      ? initialProfessionalId
      : eligiblePros[0]?.id ?? professionals[0].id
  );
  const selectedPro =
    eligiblePros.find((p) => p.id === professionalId) ??
    eligiblePros[0] ??
    professionals[0];

  const [addressId, setAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? ''
  );
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newLabel, setNewLabel] = useState<SavedAddress['label']>('Home');
  const [flatOrHouse, setFlatOrHouse] = useState('');
  const [streetArea, setStreetArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('');
  const [addrError, setAddrError] = useState<string | null>(null);

  const dateOptions = useMemo(() => getNextDates(7), []);
  const [scheduledDate, setScheduledDate] = useState(dateOptions[1]?.iso ?? dateOptions[0].iso);
  const [timeSlot, setTimeSlot] = useState(selectedPro.availabilitySlots[0] ?? '10:00 AM');
  const [recurrence, setRecurrence] = useState<RecurrenceFrequency>('one-time');
  const [customDays, setCustomDays] = useState<number[]>([1, 4]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);

  const baseAmount = selectedPro.serviceRates[service.id] ?? service.basePrice;
  const pricing = calculatePriceBreakdown({
    baseAmount,
    couponCode: appliedCoupon,
    coupons: COUPONS,
  });

  const recurringPreview = generateRecurringDates(scheduledDate, recurrence, 4, customDays);

  const handleSaveNewAddress = () => {
    setAddrError(null);
    const parsed = addressSchema.safeParse({
      label: newLabel,
      flatOrHouse,
      streetArea,
      landmark,
      pincode,
    });
    if (!parsed.success) {
      setAddrError(parsed.error.issues[0].message);
      return;
    }
    const created = addAddress(
      {
        label: parsed.data.label,
        flatOrHouse: parsed.data.flatOrHouse,
        streetArea: parsed.data.streetArea,
        landmark: parsed.data.landmark,
        city: selectedCity,
        pincode: parsed.data.pincode,
      },
      true
    );
    setAddressId(created.id);
    setShowNewAddress(false);
    setFlatOrHouse('');
    setStreetArea('');
    setLandmark('');
    setPincode('');
  };

  const toggleCustomDay = (dayIndex: number) => {
    setCustomDays((prev) =>
      prev.includes(dayIndex)
        ? prev.length > 1
          ? prev.filter((d) => d !== dayIndex)
          : prev
        : [...prev, dayIndex].sort()
    );
  };

  const handleConfirmBooking = () => {
    setBookingError(null);
    const result = createDirectBooking({
      serviceId: service.id,
      professionalId: selectedPro.id,
      addressId,
      scheduledDate,
      timeSlot,
      recurrence,
      customDays: recurrence === 'custom' ? customDays : undefined,
      couponCode: pricing.discountAmount > 0 ? appliedCoupon : undefined,
      notes: notes.trim() || undefined,
    });
    if (!result.ok) {
      setBookingError(result.error);
      return;
    }
    navigate({ view: 'booking-detail', bookingId: result.booking.id });
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <SubpageHeader
        title="Book a service"
        subtitle="Select professional, slot, schedule & review pricing"
        onBack={goBack}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Step 1: Service */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <label htmlFor="bk-service" className="text-sm font-bold text-[#0F172A]">
              1. Service
            </label>
            <select
              id="bk-service"
              value={serviceId}
              onChange={(e) => {
                setServiceId(e.target.value);
                setBookingError(null);
              }}
              className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-[#0F172A]"
            >
              {SERVICES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({formatINR(s.basePrice)})
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-500">{service.summary}</p>
          </section>

          {/* Step 2: Verified Professional */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-[#0F172A]">2. Choose a verified professional</h2>
            <div className="mt-3 space-y-2.5">
              {eligiblePros.map((pro) => {
                const active = pro.id === selectedPro.id;
                const rate = pro.serviceRates[service.id] ?? service.basePrice;
                return (
                  <button
                    key={pro.id}
                    type="button"
                    onClick={() => {
                      setProfessionalId(pro.id);
                      if (!pro.availabilitySlots.includes(timeSlot)) {
                        setTimeSlot(pro.availabilitySlots[0] ?? '10:00 AM');
                      }
                      setBookingError(null);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <ProAvatar
                      name={pro.fullName}
                      initials={pro.initials}
                      photoUrl={pro.photoUrl}
                      tone={pro.avatarTone}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#0F172A]">{pro.fullName}</p>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                        <VerifiedLabel compact />
                        <span aria-hidden="true">·</span>
                        <span>★ {pro.rating}</span>
                        <span aria-hidden="true">·</span>
                        <span>{pro.experienceYears} yrs exp</span>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatINR(rate)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Address */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F172A]">3. Service address</h2>
              <button
                type="button"
                onClick={() => setShowNewAddress((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]"
              >
                <Plus className="h-3.5 w-3.5" />
                {showNewAddress ? 'Close' : 'Add new'}
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {addresses.map((addr) => {
                const active = addr.id === addressId;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => setAddressId(addr.id)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left ${
                      active ? 'border-[#2563EB] bg-blue-50/60' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#0F172A]">
                        {addr.label}
                        {addr.isDefault ? ' · Default' : ''}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {addr.flatOrHouse}, {addr.streetArea} — {addr.pincode}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {showNewAddress && (
              <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex gap-2">
                  {(['Home', 'Work', 'Parents', 'Other'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setNewLabel(lbl)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        newLabel === lbl ? 'bg-[#2563EB] text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={flatOrHouse}
                  onChange={(e) => setFlatOrHouse(e.target.value)}
                  placeholder="Flat / Floor / House number"
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  value={streetArea}
                  onChange={(e) => setStreetArea(e.target.value)}
                  placeholder="Street / Society / Area"
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Landmark (optional)"
                    className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="6-digit pincode"
                    className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs"
                  />
                </div>
                {addrError && <p className="text-xs font-medium text-rose-700">{addrError}</p>}
                <button
                  type="button"
                  onClick={handleSaveNewAddress}
                  className="min-h-[38px] rounded-xl bg-[#0F766E] px-4 text-xs font-semibold text-white"
                >
                  Save & Use Address
                </button>
              </div>
            )}
          </section>

          {/* Step 4: Date, Slot & Recurrence */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <CalendarDays className="h-4 w-4 text-[#2563EB]" />
              4. Date, time slot & schedule
            </h2>

            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {dateOptions.map((d) => {
                const active = d.iso === scheduledDate;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => {
                      setScheduledDate(d.iso);
                      setBookingError(null);
                    }}
                    className={`flex min-w-[70px] shrink-0 flex-col items-center rounded-xl border px-3 py-2 text-center transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-[11px] font-medium opacity-80">{d.label}</span>
                    <span className="text-base font-extrabold tabular-nums">{d.dayNum}</span>
                    <span className="text-[10px] opacity-80">{d.monthShort}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700">Available time slots</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {selectedPro.availabilitySlots.map((slot) => {
                  const busy = hasSlotConflict(bookings, selectedPro.id, scheduledDate, slot);
                  const active = timeSlot === slot && !busy;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setTimeSlot(slot);
                        setBookingError(null);
                      }}
                      className={`min-h-[42px] rounded-xl border px-2 text-xs font-semibold transition-colors tabular-nums ${
                        busy
                          ? 'cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through'
                          : active
                            ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {slot}
                      {busy ? ' (Booked)' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Repeat className="h-3.5 w-3.5 text-[#0F766E]" />
                Frequency
              </p>
              <div className="flex flex-wrap gap-2">
                {(['one-time', 'daily', 'weekly', 'monthly', 'custom'] as RecurrenceFrequency[]).map(
                  (freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setRecurrence(freq)}
                      className={`min-h-[36px] rounded-xl border px-3 text-xs font-semibold capitalize ${
                        recurrence === freq
                          ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {freq.replace('-', ' ')}
                    </button>
                  )
                )}
              </div>

              {recurrence === 'custom' && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {WEEKDAYS.map((day, idx) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleCustomDay(idx)}
                      className={`h-9 w-11 rounded-lg text-xs font-semibold ${
                        customDays.includes(idx)
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              )}

              {recurrence !== 'one-time' && (
                <div className="mt-3 rounded-xl bg-teal-50/70 p-3 text-xs text-slate-700">
                  <p className="font-semibold text-[#0F766E]">Upcoming visits preview</p>
                  <p className="mt-1 tabular-nums">
                    {recurringPreview.map((d) => formatShortDate(d)).join(' · ')}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Cancel or reschedule any individual visit up to 2 hours before arrival.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="bk-notes" className="block text-xs font-semibold text-slate-700">
                Instructions for professional (optional)
              </label>
              <textarea
                id="bk-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gate code, parking info, or specific issue details..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-[#0F172A]"
              />
            </div>
          </section>
        </div>

        {/* Sticky Price Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-20 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A]">Price breakdown</h2>
            <div className="space-y-2 border-b border-slate-100 pb-3 text-xs text-slate-600">
              <p className="font-semibold text-[#0F172A]">{service.title}</p>
              <p>
                {selectedPro.fullName} · {formatShortDate(scheduledDate)} at {timeSlot}
              </p>
              <p className="capitalize">{recurrence.replace('-', ' ')} booking</p>
            </div>

            {/* Coupon */}
            <div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon (FIRST150)"
                    className="h-10 w-full rounded-xl border border-slate-300 pl-8 pr-3 font-mono text-xs uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setAppliedCoupon(couponInput.trim().toUpperCase())}
                  className="min-h-[40px] rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white"
                >
                  Apply
                </button>
              </div>
              {pricing.couponError && (
                <p className="mt-1.5 text-[11px] font-medium text-rose-600">
                  {pricing.couponError}
                </p>
              )}
              {pricing.discountAmount > 0 && (
                <p className="mt-1.5 text-[11px] font-semibold text-[#0F766E]">
                  Applied {appliedCoupon} · Saved {formatINR(pricing.discountAmount)}
                </p>
              )}
            </div>

            <dl className="space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="text-slate-600">Service charge</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(pricing.baseAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Platform & safety fee</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(pricing.platformFee)}</dd>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="flex justify-between text-[#0F766E]">
                  <dt>Coupon discount</dt>
                  <dd className="font-semibold">−{formatINR(pricing.discountAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate-600">GST (18%)</dt>
                <dd className="font-semibold text-[#0F172A]">{formatINR(pricing.gstAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm font-extrabold text-[#0F172A]">
                <dt>Total payable</dt>
                <dd>{formatINR(pricing.totalAmount)}</dd>
              </div>
            </dl>

            {bookingError && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {bookingError}
              </p>
            )}

            <button
              type="button"
              onClick={handleConfirmBooking}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm booking request
            </button>
            <p className="text-center text-[11px] text-slate-500">
              No payment charged now. You can pay online or after service completion.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
