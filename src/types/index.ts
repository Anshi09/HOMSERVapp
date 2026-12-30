export type UserRole = 'customer' | 'worker' | 'admin';

export type CityId =
  | 'bengaluru'
  | 'mumbai'
  | 'pune'
  | 'hyderabad'
  | 'delhi-ncr'
  | 'chennai';

export interface CityInfo {
  id: CityId;
  name: string;
  state: string;
  areas: string[];
  activePros: number;
}

export interface CustomerProfile {
  id: string;
  role: UserRole;
  fullName: string;
  phone: string;
  email: string;
  city: CityId;
  area: string;
  avatarUrl?: string;
  isVerified: boolean;
  joinedAt: string;
}

export interface SavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'Parents' | 'Other';
  flatOrHouse: string;
  streetArea: string;
  landmark?: string;
  city: CityId;
  pincode: string;
  isDefault: boolean;
}

export type ServiceCategoryId =
  | 'electrician'
  | 'plumber'
  | 'home-cleaning'
  | 'house-help'
  | 'carpenter'
  | 'painter'
  | 'ac-repair'
  | 'appliance-repair'
  | 'home-maintenance'
  | 'moving-assistance';

export interface ServiceCategory {
  id: ServiceCategoryId;
  name: string;
  shortName: string;
  description: string;
  startingPrice: number;
  iconName: string;
  accentBg: string;
  accentText: string;
  popular: boolean;
}

export interface ServiceItem {
  id: string;
  categoryId: ServiceCategoryId;
  title: string;
  summary: string;
  durationMinutes: number;
  basePrice: number;
  warrantyDays: number;
  includedItems: string[];
  excludedItems: string[];
  rating: number;
  bookingsCount: number;
  imageUrl?: string;
  popular?: boolean;
  recommended?: boolean;
}

export type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface ProfessionalReview {
  id: string;
  bookingId?: string;
  professionalId: string;
  customerName: string;
  rating: number;
  comment: string;
  serviceTitle: string;
  createdAt: string;
  photoLabels?: string[];
}

export interface Professional {
  id: string;
  fullName: string;
  initials: string;
  avatarTone: string;
  photoUrl?: string;
  headline: string;
  bio: string;
  verificationStatus: VerificationStatus;
  city: CityId;
  serviceAreas: string[];
  categories: ServiceCategoryId[];
  skills: string[];
  experienceYears: number;
  completedJobs: number;
  rating: number;
  reviewCount: number;
  baseVisitCharge: number;
  serviceRates: Record<string, number>;
  availableToday: boolean;
  responseTimeMinutes: number;
  languages: string[];
  availabilitySlots: string[];
  distanceKm: number;
}

export type RecurrenceFrequency = 'one-time' | 'daily' | 'weekly' | 'monthly' | 'custom';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in-progress'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'authorized' | 'paid' | 'refunded';

export interface BookingTimelineEvent {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
  completed: boolean;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  categoryId: ServiceCategoryId;
  professionalId: string;
  professionalName: string;
  professionalPhoto?: string;
  professionalInitials: string;
  professionalTone: string;
  addressId: string;
  addressSummary: string;
  scheduledDate: string; // YYYY-MM-DD
  timeSlot: string;
  recurrence: RecurrenceFrequency;
  customDays?: number[]; // 0-6 Sun-Sat
  recurringDates?: string[];
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  baseAmount: number;
  additionalCharges: number;
  gstAmount: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod?: PaymentMethodType;
  paymentReference?: string;
  arrivalOtp: string;
  notes?: string;
  sourceJobId?: string;
  sourceQuotationId?: string;
  createdAt: string;
  timeline: BookingTimelineEvent[];
  reviewed?: boolean;
}

export type JobUrgency = 'flexible' | 'this-week' | 'urgent';
export type JobStatus = 'open' | 'quoted' | 'accepted' | 'closed';

export interface JobQuotation {
  id: string;
  jobId: string;
  professionalId: string;
  price: number;
  additionalCharges: number;
  estimatedDuration: string;
  earliestDate: string;
  timeSlot: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface PostedJob {
  id: string;
  categoryId: ServiceCategoryId;
  title: string;
  description: string;
  estimatedBudget?: number;
  city: CityId;
  addressSummary: string;
  preferredDate: string;
  urgency: JobUrgency;
  mediaLabels: string[];
  status: JobStatus;
  createdAt: string;
  linkedBookingId?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderRole: 'customer' | 'professional' | 'system';
  senderName: string;
  text: string;
  createdAt: string;
}

export type NotificationCategory =
  | 'booking'
  | 'quotation'
  | 'reminder'
  | 'arrival'
  | 'payment'
  | 'complaint';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  targetRoute?: RouteState;
}

export type PaymentMethodType = 'upi' | 'card' | 'netbanking' | 'cash_after_service';

export interface PaymentRecord {
  id: string;
  bookingId: string;
  serviceTitle: string;
  amount: number;
  method: PaymentMethodType;
  status: 'paid' | 'refunded' | 'pending';
  referenceId: string;
  mode: 'test_mode';
  createdAt: string;
}

export type ComplaintStatus = 'submitted' | 'under-review' | 'resolved';

export interface Complaint {
  id: string;
  bookingId: string;
  serviceTitle: string;
  subject: string;
  description: string;
  evidenceLabels: string[];
  status: ComplaintStatus;
  createdAt: string;
  updates: {
    id: string;
    author: string;
    message: string;
    timestamp: string;
  }[];
}

export interface Coupon {
  code: string;
  label: string;
  description: string;
  discountType: 'flat' | 'percent';
  value: number;
  minOrder: number;
  maxDiscount?: number;
}

export interface PriceBreakdown {
  baseAmount: number;
  additionalCharges: number;
  platformFee: number;
  discountAmount: number;
  taxableAmount: number;
  gstAmount: number;
  totalAmount: number;
  couponError?: string;
}

export type MainTab = 'home' | 'explore' | 'bookings' | 'notifications' | 'profile';

export type AuthStep =
  | 'splash'
  | 'welcome'
  | 'login'
  | 'register'
  | 'verify-otp'
  | 'profile-setup'
  | 'location-setup';

export type RouteState =
  | { view: 'tab'; tab: MainTab }
  | { view: 'service-detail'; serviceId: string }
  | { view: 'professional-profile'; professionalId: string; serviceId?: string }
  | { view: 'direct-booking'; serviceId?: string; professionalId?: string }
  | { view: 'post-job' }
  | { view: 'job-detail'; jobId: string }
  | { view: 'booking-detail'; bookingId: string }
  | { view: 'chat'; bookingId: string }
  | { view: 'checkout'; bookingId: string }
  | { view: 'reviews'; mode: 'list' | 'write'; bookingId?: string }
  | { view: 'complaints'; bookingId?: string }
  | { view: 'addresses' }
  | { view: 'payment-history' }
  | { view: 'settings'; section?: 'privacy' | 'terms' | 'help' | 'delete' };

export type ProfessionalSortBy = 'rating' | 'price-low' | 'experience' | 'availability';

export interface MarketplaceOffer {
  id: string;
  title: string;
  subtitle: string;
  couponCode: string;
  categoryId?: ServiceCategoryId;
  validTill: string;
  highlightText: string;
}
