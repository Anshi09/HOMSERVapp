import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePriceBreakdown,
  filterAndSortProfessionals,
  generateRecurringDates,
  getCancellationPolicy,
  hasSlotConflict,
} from './marketplace';
import { phoneSchema, otpSchema, postJobSchema } from '../schemas/validation';
import type { Coupon, Professional } from '../types';

const TEST_COUPONS: Coupon[] = [
  {
    code: 'FIRST150',
    label: '₹150 off',
    description: 'Min ₹499',
    discountType: 'flat',
    value: 150,
    minOrder: 499,
  },
  {
    code: 'CLEAN15',
    label: '15% off',
    description: 'Max ₹450',
    discountType: 'percent',
    value: 15,
    minOrder: 999,
    maxDiscount: 450,
  },
];

const TEST_PROS: Professional[] = [
  {
    id: 'p1',
    fullName: 'Approved High Rated',
    initials: 'AH',
    avatarTone: '',
    headline: 'Electrician',
    bio: 'Expert wiring',
    verificationStatus: 'approved',
    city: 'bengaluru',
    serviceAreas: ['Indiranagar'],
    categories: ['electrician'],
    skills: ['Wiring'],
    experienceYears: 9,
    completedJobs: 400,
    rating: 4.9,
    reviewCount: 120,
    baseVisitCharge: 350,
    serviceRates: {},
    availableToday: false,
    responseTimeMinutes: 15,
    languages: ['English'],
    availabilitySlots: ['10:00 AM'],
    distanceKm: 2,
  },
  {
    id: 'p2',
    fullName: 'Approved Budget',
    initials: 'AB',
    avatarTone: '',
    headline: 'Electrician',
    bio: 'Quick repair',
    verificationStatus: 'approved',
    city: 'bengaluru',
    serviceAreas: ['Indiranagar'],
    categories: ['electrician'],
    skills: ['Fans'],
    experienceYears: 5,
    completedJobs: 180,
    rating: 4.6,
    reviewCount: 60,
    baseVisitCharge: 249,
    serviceRates: {},
    availableToday: true,
    responseTimeMinutes: 10,
    languages: ['Hindi'],
    availabilitySlots: ['10:00 AM'],
    distanceKm: 1,
  },
  {
    id: 'p3',
    fullName: 'Pending Worker',
    initials: 'PW',
    avatarTone: '',
    headline: 'Electrician',
    bio: 'Not yet approved',
    verificationStatus: 'pending',
    city: 'bengaluru',
    serviceAreas: ['Indiranagar'],
    categories: ['electrician'],
    skills: ['Wiring'],
    experienceYears: 10,
    completedJobs: 0,
    rating: 5.0,
    reviewCount: 0,
    baseVisitCharge: 100,
    serviceRates: {},
    availableToday: true,
    responseTimeMinutes: 5,
    languages: ['English'],
    availabilitySlots: ['10:00 AM'],
    distanceKm: 0.5,
  },
];

test('calculatePriceBreakdown applies flat coupon and GST accurately', () => {
  const result = calculatePriceBreakdown({
    baseAmount: 549,
    additionalCharges: 0,
    couponCode: 'FIRST150',
    coupons: TEST_COUPONS,
  });
  assert.equal(result.discountAmount, 150);
  assert.equal(result.platformFee, 49);
  assert.equal(result.taxableAmount, 448); // 549 - 150 + 49
  assert.equal(result.gstAmount, 81); // Math.round(448 * 0.18)
  assert.equal(result.totalAmount, 529);
  assert.equal(result.couponError, undefined);
});

test('calculatePriceBreakdown caps percent coupon and flags invalid coupon', () => {
  const capped = calculatePriceBreakdown({
    baseAmount: 4000,
    couponCode: 'clean15',
    coupons: TEST_COUPONS,
  });
  assert.equal(capped.discountAmount, 450);

  const invalid = calculatePriceBreakdown({
    baseAmount: 400,
    couponCode: 'FIRST150',
    coupons: TEST_COUPONS,
  });
  assert.equal(invalid.discountAmount, 0);
  assert.ok(invalid.couponError?.includes('Minimum order'));
});

test('generateRecurringDates builds weekly, monthly, and custom schedules', () => {
  const weekly = generateRecurringDates('2026-12-01', 'weekly', 3);
  assert.deepEqual(weekly, ['2026-12-01', '2026-12-08', '2026-12-15']);

  const monthly = generateRecurringDates('2026-12-10', 'monthly', 3);
  assert.deepEqual(monthly, ['2026-12-10', '2027-01-10', '2027-02-10']);

  const oneTime = generateRecurringDates('2026-12-10', 'one-time', 4);
  assert.deepEqual(oneTime, ['2026-12-10']);
});

test('hasSlotConflict prevents double booking active slots only', () => {
  const existing = [
    { professionalId: 'p1', scheduledDate: '2026-12-31', timeSlot: '11:30 AM', status: 'confirmed' as const },
    { professionalId: 'p1', scheduledDate: '2026-12-31', timeSlot: '02:30 PM', status: 'cancelled' as const },
  ];
  assert.equal(hasSlotConflict(existing, 'p1', '2026-12-31', '11:30 AM'), true);
  assert.equal(hasSlotConflict(existing, 'p1', '2026-12-31', '02:30 PM'), false);
  assert.equal(hasSlotConflict(existing, 'p2', '2026-12-31', '11:30 AM'), false);
});

test('filterAndSortProfessionals hides pending professionals and sorts properly', () => {
  const byRating = filterAndSortProfessionals(TEST_PROS, {
    city: 'bengaluru',
    categoryId: 'electrician',
    sortBy: 'rating',
  });
  assert.equal(byRating.length, 2);
  assert.equal(byRating[0].id, 'p1');
  assert.ok(byRating.every((p) => p.verificationStatus === 'approved'));

  const byPrice = filterAndSortProfessionals(TEST_PROS, {
    city: 'bengaluru',
    categoryId: 'electrician',
    sortBy: 'price-low',
  });
  assert.equal(byPrice[0].id, 'p2');

  const byAvailability = filterAndSortProfessionals(TEST_PROS, {
    city: 'bengaluru',
    categoryId: 'electrician',
    sortBy: 'availability',
  });
  assert.equal(byAvailability[0].id, 'p2');
});

test('getCancellationPolicy respects booking lifecycle', () => {
  assert.equal(getCancellationPolicy('pending').canCancel, true);
  assert.equal(getCancellationPolicy('in-progress').canCancel, false);
  assert.equal(getCancellationPolicy('completed').canReschedule, false);
});

test('Zod validation schemas catch invalid Indian phone, OTP, and job posting', () => {
  assert.equal(phoneSchema.safeParse('9876543210').success, true);
  assert.equal(phoneSchema.safeParse('12345').success, false);
  assert.equal(otpSchema.safeParse('123456').success, true);
  assert.equal(otpSchema.safeParse('1234').success, false);
  assert.equal(
    postJobSchema.safeParse({
      categoryId: 'plumber',
      title: 'Fix leak',
      description: 'Short',
      estimatedBudget: '50',
      preferredDate: '',
      urgency: 'urgent',
    }).success,
    false
  );
});
