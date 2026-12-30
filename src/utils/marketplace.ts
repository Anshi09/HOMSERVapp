import type {
  Booking,
  CityId,
  Coupon,
  PriceBreakdown,
  Professional,
  ProfessionalSortBy,
  RecurrenceFrequency,
  ServiceCategoryId,
  ServiceItem,
} from '../types';

export const PLATFORM_CONVENIENCE_FEE = 49;
export const GST_RATE = 0.18;

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function calculatePriceBreakdown(params: {
  baseAmount: number;
  additionalCharges?: number;
  couponCode?: string;
  coupons: Coupon[];
  includePlatformFee?: boolean;
}): PriceBreakdown {
  const baseAmount = Math.max(0, Math.round(params.baseAmount));
  const additionalCharges = Math.max(0, Math.round(params.additionalCharges ?? 0));
  const platformFee = params.includePlatformFee === false ? 0 : PLATFORM_CONVENIENCE_FEE;
  const subtotal = baseAmount + additionalCharges;

  let discountAmount = 0;
  let couponError: string | undefined;

  const trimmedCode = (params.couponCode ?? '').trim().toUpperCase();
  if (trimmedCode) {
    const matched = params.coupons.find((c) => c.code.toUpperCase() === trimmedCode);
    if (!matched) {
      couponError = `Coupon "${trimmedCode}" is invalid or expired.`;
    } else if (subtotal < matched.minOrder) {
      couponError = `Minimum order ${formatINR(matched.minOrder)} required for ${matched.code}.`;
    } else if (matched.discountType === 'flat') {
      discountAmount = matched.value;
    } else {
      const pct = Math.round((subtotal * matched.value) / 100);
      discountAmount = matched.maxDiscount ? Math.min(pct, matched.maxDiscount) : pct;
    }
  }

  discountAmount = Math.min(discountAmount, subtotal);
  const taxableAmount = Math.max(0, subtotal - discountAmount + platformFee);
  const gstAmount = Math.round(taxableAmount * GST_RATE);
  const totalAmount = taxableAmount + gstAmount;

  return {
    baseAmount,
    additionalCharges,
    platformFee,
    discountAmount,
    taxableAmount,
    gstAmount,
    totalAmount,
    couponError,
  };
}

export function generateRecurringDates(
  startDate: string,
  recurrence: RecurrenceFrequency,
  count = 4,
  customDays: number[] = []
): string[] {
  const start = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) return [startDate];

  const toISO = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  if (recurrence === 'one-time') {
    return [toISO(start)];
  }

  const dates: string[] = [];

  if (recurrence === 'custom') {
    const validDays = customDays.length > 0 ? [...new Set(customDays)].sort() : [start.getDay()];
    const cursor = new Date(start);
    let safety = 0;
    while (dates.length < count && safety < 60) {
      if (validDays.includes(cursor.getDay())) {
        dates.push(toISO(cursor));
      }
      cursor.setDate(cursor.getDate() + 1);
      safety += 1;
    }
    return dates;
  }

  for (let i = 0; i < count; i += 1) {
    const next = new Date(start);
    if (recurrence === 'daily') next.setDate(start.getDate() + i);
    if (recurrence === 'weekly') next.setDate(start.getDate() + i * 7);
    if (recurrence === 'monthly') next.setMonth(start.getMonth() + i);
    dates.push(toISO(next));
  }

  return dates;
}

export function hasSlotConflict(
  existingBookings: Pick<Booking, 'professionalId' | 'scheduledDate' | 'timeSlot' | 'status'>[],
  professionalId: string,
  scheduledDate: string,
  timeSlot: string,
  ignoreBookingId?: string
): boolean {
  const activeStatuses = new Set(['pending', 'confirmed', 'in-progress']);
  return existingBookings.some((b) => {
    const full = b as Partial<Booking>;
    if (ignoreBookingId && full.id === ignoreBookingId) return false;
    return (
      b.professionalId === professionalId &&
      b.scheduledDate === scheduledDate &&
      b.timeSlot === timeSlot &&
      activeStatuses.has(b.status)
    );
  });
}

export function getCancellationPolicy(status: Booking['status']): {
  canCancel: boolean;
  canReschedule: boolean;
  feeLabel: string;
  refundPercent: number;
} {
  if (status === 'pending') {
    return {
      canCancel: true,
      canReschedule: true,
      feeLabel: 'Free cancellation before confirmation',
      refundPercent: 100,
    };
  }
  if (status === 'confirmed') {
    return {
      canCancel: true,
      canReschedule: true,
      feeLabel: 'Free reschedule or ₹99 late cancellation fee within 2 hrs of arrival',
      refundPercent: 100,
    };
  }
  if (status === 'in-progress') {
    return {
      canCancel: false,
      canReschedule: false,
      feeLabel: 'Service already started. Raise a support request if needed.',
      refundPercent: 0,
    };
  }
  return {
    canCancel: false,
    canReschedule: false,
    feeLabel: status === 'completed' ? 'Completed bookings cannot be cancelled.' : 'Already cancelled.',
    refundPercent: 0,
  };
}

export function filterAndSortProfessionals(
  professionals: Professional[],
  options: {
    city?: CityId;
    categoryId?: ServiceCategoryId | 'all';
    query?: string;
    onlyAvailableToday?: boolean;
    sortBy?: ProfessionalSortBy;
  }
): Professional[] {
  const q = (options.query ?? '').trim().toLowerCase();

  const filtered = professionals.filter((pro) => {
    // CRITICAL marketplace integrity rule: only approved professionals may appear
    if (pro.verificationStatus !== 'approved') return false;
    if (options.city && pro.city !== options.city) return false;
    if (options.categoryId && options.categoryId !== 'all') {
      if (!pro.categories.includes(options.categoryId)) return false;
    }
    if (options.onlyAvailableToday && !pro.availableToday) return false;
    if (q) {
      const haystack = [
        pro.fullName,
        pro.headline,
        pro.bio,
        ...pro.skills,
        ...pro.serviceAreas,
        ...pro.categories,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sortBy = options.sortBy ?? 'rating';
  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-low') return a.baseVisitCharge - b.baseVisitCharge;
    if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
    if (sortBy === 'availability') {
      if (a.availableToday !== b.availableToday) return a.availableToday ? -1 : 1;
      return a.distanceKm - b.distanceKm;
    }
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.completedJobs - a.completedJobs;
  });
}

export function filterServices(
  services: ServiceItem[],
  options: {
    categoryId?: ServiceCategoryId | 'all';
    query?: string;
  }
): ServiceItem[] {
  const q = (options.query ?? '').trim().toLowerCase();
  return services.filter((srv) => {
    if (options.categoryId && options.categoryId !== 'all' && srv.categoryId !== options.categoryId) {
      return false;
    }
    if (q) {
      const haystack = [srv.title, srv.summary, srv.categoryId, ...srv.includedItems]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function getNextDates(days = 7): { iso: string; dayShort: string; dayNum: string; monthShort: string; label: string }[] {
  const list = [];
  const base = new Date();
  for (let i = 0; i < days; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${day}`;
    list.push({
      iso,
      dayShort: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dayNum: String(d.getDate()),
      monthShort: d.toLocaleDateString('en-IN', { month: 'short' }),
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
    });
  }
  return list;
}

export function generateFourDigitOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function generateBookingCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `HS-2026-${num}`;
}

export function statusLabel(status: Booking['status']): string {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'confirmed':
      return 'Confirmed';
    case 'in-progress':
      return 'In Progress';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
  }
}
