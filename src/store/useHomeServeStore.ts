import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppNotification,
  AuthStep,
  Booking,
  ChatMessage,
  CityId,
  Complaint,
  CustomerProfile,
  JobQuotation,
  MainTab,
  PaymentMethodType,
  PaymentRecord,
  PostedJob,
  Professional,
  ProfessionalReview,
  RecurrenceFrequency,
  RouteState,
  SavedAddress,
  ServiceCategoryId,
} from '@/src/types';
import {
  COUPONS,
  INITIAL_ADDRESSES,
  INITIAL_BOOKINGS,
  INITIAL_COMPLAINTS,
  INITIAL_CUSTOMER,
  INITIAL_JOBS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_QUOTATIONS,
  INITIAL_REVIEWS,
  PROFESSIONALS,
  SERVICES,
} from '@/src/services/mock/seedData';
import {
  calculatePriceBreakdown,
  generateBookingCode,
  generateFourDigitOtp,
  generateRecurringDates,
  hasSlotConflict,
} from '@/src/utils/marketplace';

interface PendingAuthDraft {
  mode: 'login' | 'register';
  fullName: string;
  phone: string;
  email: string;
}

interface HomeServeState {
  isAuthenticated: boolean;
  authStep: AuthStep;
  pendingAuth: PendingAuthDraft | null;
  route: RouteState;
  routeHistory: RouteState[];

  customer: CustomerProfile;
  addresses: SavedAddress[];
  selectedCity: CityId;
  selectedArea: string;

  bookings: Booking[];
  jobs: PostedJob[];
  quotations: JobQuotation[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  payments: PaymentRecord[];
  reviews: ProfessionalReview[];
  complaints: Complaint[];
  professionals: Professional[];

  exploreCategory: ServiceCategoryId | 'all';
  exploreQuery: string;
  toastMessage: string | null;

  // Auth & Navigation
  setAuthStep: (step: AuthStep) => void;
  startOtpFlow: (draft: PendingAuthDraft) => void;
  completeOtpVerification: () => void;
  completeProfileSetup: (fullName: string, email: string) => void;
  completeLocationSetup: (city: CityId, area: string, firstAddress?: Omit<SavedAddress, 'id' | 'isDefault'>) => void;
  signInDemoCustomer: () => void;
  logout: () => void;

  navigate: (next: RouteState) => void;
  goTab: (tab: MainTab) => void;
  goBack: () => void;
  setExploreFilter: (category: ServiceCategoryId | 'all', query?: string) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;

  // Location & Profile
  setLocation: (city: CityId, area: string) => void;
  updateCustomerProfile: (patch: Partial<Pick<CustomerProfile, 'fullName' | 'email' | 'phone'>>) => void;
  addAddress: (address: Omit<SavedAddress, 'id' | 'isDefault'>, setDefault?: boolean) => SavedAddress;
  setDefaultAddress: (addressId: string) => void;
  deleteAddress: (addressId: string) => void;

  // Bookings
  createDirectBooking: (input: {
    serviceId: string;
    professionalId: string;
    addressId: string;
    scheduledDate: string;
    timeSlot: string;
    recurrence: RecurrenceFrequency;
    customDays?: number[];
    couponCode?: string;
    notes?: string;
  }) => { ok: true; booking: Booking } | { ok: false; error: string };
  rescheduleBooking: (bookingId: string, newDate: string, newSlot: string) => { ok: boolean; error?: string };
  cancelBooking: (bookingId: string, reason?: string) => void;
  markBookingCompleted: (bookingId: string) => void;

  // Jobs & Quotations
  postCustomJob: (input: {
    categoryId: ServiceCategoryId;
    title: string;
    description: string;
    estimatedBudget?: number;
    addressSummary: string;
    preferredDate: string;
    urgency: PostedJob['urgency'];
    mediaLabels: string[];
  }) => PostedJob;
  acceptQuotation: (quotationId: string) => { ok: true; booking: Booking } | { ok: false; error: string };

  // Chat & Notifications
  sendMessage: (bookingId: string, text: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Payments
  recordVerifiedPayment: (params: {
    bookingId: string;
    method: PaymentMethodType;
    referenceId: string;
    amount: number;
    couponCode?: string;
    discountAmount: number;
    gstAmount: number;
  }) => void;

  // Reviews & Complaints
  submitReview: (input: {
    bookingId: string;
    rating: number;
    comment: string;
    photoLabels?: string[];
  }) => { ok: boolean; error?: string };
  submitComplaint: (input: {
    bookingId: string;
    subject: string;
    description: string;
    evidenceLabels: string[];
  }) => Complaint;

  // Reset / Account delete demo
  deleteAccountAndReset: () => void;
}

export const useHomeServeStore = create<HomeServeState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      authStep: 'welcome',
      pendingAuth: null,
      route: { view: 'tab', tab: 'home' },
      routeHistory: [],

      customer: INITIAL_CUSTOMER,
      addresses: INITIAL_ADDRESSES,
      selectedCity: 'bengaluru',
      selectedArea: 'Indiranagar',

      bookings: INITIAL_BOOKINGS,
      jobs: INITIAL_JOBS,
      quotations: INITIAL_QUOTATIONS,
      messages: INITIAL_MESSAGES,
      notifications: INITIAL_NOTIFICATIONS,
      payments: INITIAL_PAYMENTS,
      reviews: INITIAL_REVIEWS,
      complaints: INITIAL_COMPLAINTS,
      professionals: PROFESSIONALS,

      exploreCategory: 'all',
      exploreQuery: '',
      toastMessage: null,

      setAuthStep: (step) => set({ authStep: step }),

      startOtpFlow: (draft) =>
        set({
          pendingAuth: draft,
          authStep: 'verify-otp',
        }),

      completeOtpVerification: () => {
        const { pendingAuth, customer } = get();
        if (pendingAuth?.mode === 'register') {
          set({
            customer: {
              ...customer,
              fullName: pendingAuth.fullName || customer.fullName,
              phone: pendingAuth.phone,
              email: pendingAuth.email || customer.email,
              isVerified: true,
            },
            authStep: 'profile-setup',
          });
        } else {
          set({
            customer: {
              ...customer,
              phone: pendingAuth?.phone || customer.phone,
              isVerified: true,
            },
            isAuthenticated: true,
            pendingAuth: null,
            route: { view: 'tab', tab: 'home' },
            routeHistory: [],
            toastMessage: 'Welcome back to HomeServe',
          });
        }
      },

      completeProfileSetup: (fullName, email) =>
        set((state) => ({
          customer: { ...state.customer, fullName, email },
          authStep: 'location-setup',
        })),

      completeLocationSetup: (city, area, firstAddress) => {
        set((state) => {
          const updatedAddresses = firstAddress
            ? [
                {
                  ...firstAddress,
                  id: `addr-${Date.now()}`,
                  city,
                  isDefault: true,
                },
                ...state.addresses.map((a) => ({ ...a, isDefault: false })),
              ]
            : state.addresses;
          return {
            selectedCity: city,
            selectedArea: area,
            customer: { ...state.customer, city, area },
            addresses: updatedAddresses,
            isAuthenticated: true,
            pendingAuth: null,
            route: { view: 'tab', tab: 'home' },
            routeHistory: [],
            toastMessage: `Service location set to ${area}`,
          };
        });
      },

      signInDemoCustomer: () =>
        set({
          isAuthenticated: true,
          pendingAuth: null,
          route: { view: 'tab', tab: 'home' },
          routeHistory: [],
          toastMessage: 'Signed in with demo customer account',
        }),

      logout: () =>
        set({
          isAuthenticated: false,
          authStep: 'welcome',
          pendingAuth: null,
          route: { view: 'tab', tab: 'home' },
          routeHistory: [],
        }),

      navigate: (next) =>
        set((state) => ({
          routeHistory: [...state.routeHistory.slice(-15), state.route],
          route: next,
        })),

      goTab: (tab) =>
        set({
          route: { view: 'tab', tab },
          routeHistory: [],
        }),

      goBack: () =>
        set((state) => {
          if (state.routeHistory.length === 0) {
            return { route: { view: 'tab', tab: 'home' } };
          }
          const nextHistory = [...state.routeHistory];
          const prev = nextHistory.pop()!;
          return { route: prev, routeHistory: nextHistory };
        }),

      setExploreFilter: (category, query) =>
        set((state) => ({
          exploreCategory: category,
          exploreQuery: query !== undefined ? query : state.exploreQuery,
        })),

      showToast: (msg) => set({ toastMessage: msg }),
      clearToast: () => set({ toastMessage: null }),

      setLocation: (city, area) =>
        set((state) => ({
          selectedCity: city,
          selectedArea: area,
          customer: { ...state.customer, city, area },
          toastMessage: `Location updated to ${area}`,
        })),

      updateCustomerProfile: (patch) =>
        set((state) => ({
          customer: { ...state.customer, ...patch },
          toastMessage: 'Profile updated',
        })),

      addAddress: (address, setDefault = false) => {
        const created: SavedAddress = {
          ...address,
          id: `addr-${Date.now()}`,
          isDefault: setDefault || get().addresses.length === 0,
        };
        set((state) => ({
          addresses: created.isDefault
            ? [created, ...state.addresses.map((a) => ({ ...a, isDefault: false }))]
            : [...state.addresses, created],
          toastMessage: 'Saved new address',
        }));
        return created;
      },

      setDefaultAddress: (addressId) =>
        set((state) => ({
          addresses: state.addresses.map((a) => ({ ...a, isDefault: a.id === addressId })),
          toastMessage: 'Default address updated',
        })),

      deleteAddress: (addressId) =>
        set((state) => {
          const remaining = state.addresses.filter((a) => a.id !== addressId);
          if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
            remaining[0] = { ...remaining[0], isDefault: true };
          }
          return { addresses: remaining, toastMessage: 'Address removed' };
        }),

      createDirectBooking: (input) => {
        const state = get();
        const service = SERVICES.find((s) => s.id === input.serviceId);
        const pro = state.professionals.find((p) => p.id === input.professionalId);
        const address = state.addresses.find((a) => a.id === input.addressId);

        if (!service || !pro || !address) {
          return { ok: false, error: 'Select a valid service, professional, and address.' };
        }
        if (pro.verificationStatus !== 'approved') {
          return { ok: false, error: 'Only verified professionals can be booked.' };
        }
        if (hasSlotConflict(state.bookings, pro.id, input.scheduledDate, input.timeSlot)) {
          return {
            ok: false,
            error: `${pro.fullName} is already booked on ${input.scheduledDate} at ${input.timeSlot}. Choose another slot.`,
          };
        }

        const baseAmount = pro.serviceRates[service.id] ?? service.basePrice;
        const pricing = calculatePriceBreakdown({
          baseAmount,
          couponCode: input.couponCode,
          coupons: COUPONS,
        });

        const bookingId = generateBookingCode();
        const arrivalOtp = generateFourDigitOtp();
        const recurringDates =
          input.recurrence === 'one-time'
            ? undefined
            : generateRecurringDates(input.scheduledDate, input.recurrence, 4, input.customDays);

        const booking: Booking = {
          id: bookingId,
          serviceId: service.id,
          serviceTitle: service.title,
          categoryId: service.categoryId,
          professionalId: pro.id,
          professionalName: pro.fullName,
          professionalPhoto: pro.photoUrl,
          professionalInitials: pro.initials,
          professionalTone: pro.avatarTone,
          addressId: address.id,
          addressSummary: `${address.flatOrHouse}, ${address.streetArea}`,
          scheduledDate: input.scheduledDate,
          timeSlot: input.timeSlot,
          recurrence: input.recurrence,
          customDays: input.customDays,
          recurringDates,
          status: 'pending',
          paymentStatus: 'unpaid',
          baseAmount: pricing.baseAmount,
          additionalCharges: 0,
          gstAmount: pricing.gstAmount,
          discountAmount: pricing.discountAmount,
          couponCode: pricing.discountAmount > 0 ? input.couponCode?.trim().toUpperCase() : undefined,
          totalAmount: pricing.totalAmount,
          arrivalOtp,
          notes: input.notes,
          createdAt: new Date().toISOString(),
          timeline: [
            {
              id: 't1',
              label: 'Booking requested',
              detail: `Sent to ${pro.fullName} for ${input.timeSlot}`,
              timestamp: 'Just now',
              completed: true,
            },
            {
              id: 't2',
              label: 'Awaiting professional confirmation',
              detail: `Typical response time: ${pro.responseTimeMinutes} mins`,
              timestamp: 'Pending',
              completed: false,
            },
            {
              id: 't3',
              label: 'Arrival OTP check',
              detail: `Share code ${arrivalOtp} at doorstep`,
              timestamp: 'Scheduled',
              completed: false,
            },
            {
              id: 't4',
              label: 'Completion & review',
              detail: 'Confirm work completed before payment/review',
              timestamp: 'Pending',
              completed: false,
            },
          ],
        };

        const notif: AppNotification = {
          id: `n-${Date.now()}`,
          category: 'booking',
          title: `Booking request sent (${bookingId})`,
          body: `${service.title} with ${pro.fullName} on ${input.scheduledDate} at ${input.timeSlot}.`,
          createdAt: 'Just now',
          read: false,
          targetRoute: { view: 'booking-detail', bookingId },
        };

        const sysMsg: ChatMessage = {
          id: `m-${Date.now()}`,
          conversationId: bookingId,
          senderRole: 'system',
          senderName: 'HomeServe',
          text: `Booking ${bookingId} created. You can message ${pro.fullName} here regarding access instructions or tools.`,
          createdAt: 'Just now',
        };

        set({
          bookings: [booking, ...state.bookings],
          notifications: [notif, ...state.notifications],
          messages: [...state.messages, sysMsg],
          toastMessage: `Booking ${bookingId} requested`,
        });

        return { ok: true, booking };
      },

      rescheduleBooking: (bookingId, newDate, newSlot) => {
        const state = get();
        const target = state.bookings.find((b) => b.id === bookingId);
        if (!target) return { ok: false, error: 'Booking not found' };
        if (hasSlotConflict(state.bookings, target.professionalId, newDate, newSlot, bookingId)) {
          return { ok: false, error: 'That slot is already reserved. Pick another time.' };
        }
        set({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  scheduledDate: newDate,
                  timeSlot: newSlot,
                  recurringDates:
                    b.recurrence === 'one-time'
                      ? undefined
                      : generateRecurringDates(newDate, b.recurrence, 4, b.customDays),
                  timeline: [
                    ...b.timeline,
                    {
                      id: `t-rs-${Date.now()}`,
                      label: 'Booking rescheduled',
                      detail: `Moved to ${newDate} at ${newSlot}`,
                      timestamp: 'Just now',
                      completed: true,
                    },
                  ],
                }
              : b
          ),
          toastMessage: `Rescheduled to ${newDate}, ${newSlot}`,
        });
        return { ok: true };
      },

      cancelBooking: (bookingId, reason) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: 'cancelled',
                  paymentStatus: b.paymentStatus === 'paid' ? 'refunded' : b.paymentStatus,
                  timeline: [
                    ...b.timeline,
                    {
                      id: `t-cx-${Date.now()}`,
                      label: 'Booking cancelled',
                      detail: reason || 'Cancelled by customer',
                      timestamp: 'Just now',
                      completed: true,
                    },
                  ],
                }
              : b
          ),
          notifications: [
            {
              id: `n-cx-${Date.now()}`,
              category: 'booking',
              title: `Booking ${bookingId} cancelled`,
              body: reason || 'Your booking has been cancelled as requested.',
              createdAt: 'Just now',
              read: false,
              targetRoute: { view: 'booking-detail', bookingId },
            },
            ...state.notifications,
          ],
          toastMessage: `Booking ${bookingId} cancelled`,
        })),

      markBookingCompleted: (bookingId) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: 'completed',
                  timeline: b.timeline.map((ev) => ({ ...ev, completed: true })),
                }
              : b
          ),
          toastMessage: 'Marked as completed. You can now leave a review.',
        })),

      postCustomJob: (input) => {
        const state = get();
        const jobId = `JOB-${Math.floor(1000 + Math.random() * 9000)}`;
        const job: PostedJob = {
          id: jobId,
          categoryId: input.categoryId,
          title: input.title,
          description: input.description,
          estimatedBudget: input.estimatedBudget,
          city: state.selectedCity,
          addressSummary: input.addressSummary,
          preferredDate: input.preferredDate,
          urgency: input.urgency,
          mediaLabels: input.mediaLabels,
          status: 'quoted',
          createdAt: new Date().toISOString(),
        };

        // Generate 2 transparent demo quotations from approved local professionals
        const eligible = state.professionals.filter(
          (p) => p.verificationStatus === 'approved' && p.categories.includes(input.categoryId)
        );
        const fallback = state.professionals.filter((p) => p.verificationStatus === 'approved');
        const bidders = (eligible.length >= 2 ? eligible : [...eligible, ...fallback]).slice(0, 2);
        const baseEst = input.estimatedBudget && input.estimatedBudget >= 400 ? input.estimatedBudget : 1200;

        const newQuotes: JobQuotation[] = bidders.map((pro, idx) => ({
          id: `Q-${Date.now()}-${idx}`,
          jobId,
          professionalId: pro.id,
          price: Math.round(baseEst * (idx === 0 ? 0.92 : 1.05)),
          additionalCharges: idx === 0 ? 150 : 0,
          estimatedDuration: idx === 0 ? '2 hrs' : '2.5 hrs',
          earliestDate: input.preferredDate,
          timeSlot: pro.availabilitySlots[0] ?? '10:00 AM',
          message:
            idx === 0
              ? `Ready to inspect and complete this job on ${input.preferredDate}. Parts if required are billed at MRP.`
              : `All-inclusive labor estimate with 30-day HomeServe service warranty.`,
          status: 'pending',
          createdAt: new Date().toISOString(),
        }));

        set({
          jobs: [job, ...state.jobs],
          quotations: [...newQuotes, ...state.quotations],
          notifications: [
            {
              id: `n-job-${Date.now()}`,
              category: 'quotation',
              title: `${newQuotes.length} quotations ready for ${jobId}`,
              body: `Compare quotes for "${input.title}".`,
              createdAt: 'Just now',
              read: false,
              targetRoute: { view: 'job-detail', jobId },
            },
            ...state.notifications,
          ],
          toastMessage: `Job ${jobId} posted · ${newQuotes.length} quotes received`,
        });

        return job;
      },

      acceptQuotation: (quotationId) => {
        const state = get();
        const quote = state.quotations.find((q) => q.id === quotationId);
        if (!quote) return { ok: false, error: 'Quotation not found.' };
        const job = state.jobs.find((j) => j.id === quote.jobId);
        const pro = state.professionals.find((p) => p.id === quote.professionalId);
        if (!job || !pro) return { ok: false, error: 'Job or professional missing.' };

        const pricing = calculatePriceBreakdown({
          baseAmount: quote.price,
          additionalCharges: quote.additionalCharges,
          coupons: COUPONS,
        });

        const bookingId = generateBookingCode();
        const arrivalOtp = generateFourDigitOtp();
        const linkedBooking: Booking = {
          id: bookingId,
          serviceId: `job-${job.id}`,
          serviceTitle: job.title,
          categoryId: job.categoryId,
          professionalId: pro.id,
          professionalName: pro.fullName,
          professionalPhoto: pro.photoUrl,
          professionalInitials: pro.initials,
          professionalTone: pro.avatarTone,
          addressId: state.addresses[0]?.id ?? 'addr-home',
          addressSummary: job.addressSummary,
          scheduledDate: quote.earliestDate,
          timeSlot: quote.timeSlot,
          recurrence: 'one-time',
          status: 'confirmed',
          paymentStatus: 'unpaid',
          baseAmount: pricing.baseAmount,
          additionalCharges: pricing.additionalCharges,
          gstAmount: pricing.gstAmount,
          discountAmount: 0,
          totalAmount: pricing.totalAmount,
          arrivalOtp,
          sourceJobId: job.id,
          sourceQuotationId: quote.id,
          createdAt: new Date().toISOString(),
          timeline: [
            {
              id: 't1',
              label: 'Quotation accepted',
              detail: `Accepted quote from ${pro.fullName} for ${job.id}`,
              timestamp: 'Just now',
              completed: true,
            },
            {
              id: 't2',
              label: 'Booking confirmed',
              detail: `Scheduled for ${quote.earliestDate} at ${quote.timeSlot}`,
              timestamp: 'Just now',
              completed: true,
            },
            {
              id: 't3',
              label: 'Arrival verification',
              detail: `Share OTP ${arrivalOtp} when professional arrives`,
              timestamp: 'Scheduled',
              completed: false,
            },
          ],
        };

        set({
          quotations: state.quotations.map((q) =>
            q.jobId === job.id
              ? { ...q, status: q.id === quotationId ? 'accepted' : 'declined' }
              : q
          ),
          jobs: state.jobs.map((j) =>
            j.id === job.id ? { ...j, status: 'accepted', linkedBookingId: bookingId } : j
          ),
          bookings: [linkedBooking, ...state.bookings],
          notifications: [
            {
              id: `n-qa-${Date.now()}`,
              category: 'booking',
              title: `Quotation accepted · Booking ${bookingId}`,
              body: `${pro.fullName} is confirmed for ${quote.earliestDate} at ${quote.timeSlot}.`,
              createdAt: 'Just now',
              read: false,
              targetRoute: { view: 'booking-detail', bookingId },
            },
            ...state.notifications,
          ],
          toastMessage: `Accepted quote · Created booking ${bookingId}`,
        });

        return { ok: true, booking: linkedBooking };
      },

      sendMessage: (bookingId, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        const state = get();
        const booking = state.bookings.find((b) => b.id === bookingId);
        const custMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          conversationId: bookingId,
          senderRole: 'customer',
          senderName: state.customer.fullName,
          text: trimmed,
          createdAt: 'Just now',
        };
        const proReply: ChatMessage = {
          id: `msg-reply-${Date.now() + 1}`,
          conversationId: bookingId,
          senderRole: 'professional',
          senderName: booking?.professionalName ?? 'Professional',
          text: 'Got it, thank you for letting me know. I will keep everything ready for the scheduled slot.',
          createdAt: 'Just now',
        };
        set({
          messages: [...state.messages, custMsg, proReply],
        });
      },

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          toastMessage: 'All notifications marked read',
        })),

      recordVerifiedPayment: ({ bookingId, method, referenceId, amount, couponCode, discountAmount, gstAmount }) => {
        const state = get();
        const booking = state.bookings.find((b) => b.id === bookingId);
        const isCOD = method === 'cash_after_service';

        const payment: PaymentRecord = {
          id: `PAY-${Math.floor(100 + Math.random() * 900)}`,
          bookingId,
          serviceTitle: booking?.serviceTitle ?? 'HomeServe Booking',
          amount,
          method,
          status: isCOD ? 'pending' : 'paid',
          referenceId,
          mode: 'test_mode',
          createdAt: new Date().toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
        };

        set({
          bookings: state.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  paymentStatus: isCOD ? 'authorized' : 'paid',
                  paymentMethod: method,
                  paymentReference: referenceId,
                  couponCode: discountAmount > 0 ? couponCode : b.couponCode,
                  discountAmount,
                  gstAmount,
                  totalAmount: amount,
                }
              : b
          ),
          payments: [payment, ...state.payments],
          notifications: [
            {
              id: `n-pay-${Date.now()}`,
              category: 'payment',
              title: isCOD ? 'Pay After Service confirmed' : `Payment verified for ${bookingId}`,
              body: `₹${amount} recorded via ${method.toUpperCase()} (test mode).`,
              createdAt: 'Just now',
              read: false,
              targetRoute: { view: 'booking-detail', bookingId },
            },
            ...state.notifications,
          ],
          toastMessage: isCOD ? 'Pay After Service selected' : 'Test-mode payment verified',
        });
      },

      submitReview: ({ bookingId, rating, comment, photoLabels }) => {
        const state = get();
        const booking = state.bookings.find((b) => b.id === bookingId);
        if (!booking || booking.status !== 'completed') {
          return { ok: false, error: 'Only completed bookings can be reviewed.' };
        }
        const review: ProfessionalReview = {
          id: `rev-${Date.now()}`,
          bookingId,
          professionalId: booking.professionalId,
          customerName: state.customer.fullName,
          rating,
          comment,
          serviceTitle: booking.serviceTitle,
          createdAt: new Date().toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
          photoLabels,
        };
        set({
          reviews: [review, ...state.reviews],
          bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, reviewed: true } : b)),
          toastMessage: 'Thank you for your review',
        });
        return { ok: true };
      },

      submitComplaint: ({ bookingId, subject, description, evidenceLabels }) => {
        const state = get();
        const booking = state.bookings.find((b) => b.id === bookingId);
        const complaint: Complaint = {
          id: `CMP-${Math.floor(1000 + Math.random() * 9000)}`,
          bookingId,
          serviceTitle: booking?.serviceTitle ?? 'Booking Support',
          subject,
          description,
          evidenceLabels,
          status: 'under-review',
          createdAt: new Date().toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
          updates: [
            {
              id: `u-${Date.now()}`,
              author: 'HomeServe Support',
              message: 'Complaint logged and assigned to a resolution specialist. Typical reply within 4 hours.',
              timestamp: 'Just now',
            },
          ],
        };
        set({
          complaints: [complaint, ...state.complaints],
          notifications: [
            {
              id: `n-cmp-${Date.now()}`,
              category: 'complaint',
              title: `Support ticket ${complaint.id} created`,
              body: subject,
              createdAt: 'Just now',
              read: false,
              targetRoute: { view: 'complaints', bookingId },
            },
            ...state.notifications,
          ],
          toastMessage: `Support ticket ${complaint.id} raised`,
        });
        return complaint;
      },

      deleteAccountAndReset: () => {
        localStorage.removeItem('homeserve-customer-store');
        set({
          isAuthenticated: false,
          authStep: 'welcome',
          pendingAuth: null,
          route: { view: 'tab', tab: 'home' },
          routeHistory: [],
          customer: INITIAL_CUSTOMER,
          addresses: INITIAL_ADDRESSES,
          bookings: INITIAL_BOOKINGS,
          jobs: INITIAL_JOBS,
          quotations: INITIAL_QUOTATIONS,
          messages: INITIAL_MESSAGES,
          notifications: INITIAL_NOTIFICATIONS,
          payments: INITIAL_PAYMENTS,
          reviews: INITIAL_REVIEWS,
          complaints: INITIAL_COMPLAINTS,
          toastMessage: 'Account deletion request recorded and local demo reset',
        });
      },
    }),
    {
      name: 'homeserve-customer-store',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        customer: state.customer,
        addresses: state.addresses,
        selectedCity: state.selectedCity,
        selectedArea: state.selectedArea,
        bookings: state.bookings,
        jobs: state.jobs,
        quotations: state.quotations,
        messages: state.messages,
        notifications: state.notifications,
        payments: state.payments,
        reviews: state.reviews,
        complaints: state.complaints,
      }),
    }
  )
);
