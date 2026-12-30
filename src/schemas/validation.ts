import { z } from 'zod';

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Enter the 6-digit verification code');

export const loginSchema = z.object({
  phone: phoneSchema,
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name (at least 2 characters)'),
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .or(z.literal('')),
});

export const profileSetupSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Enter a valid email address').or(z.literal('')),
});

export const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Parents', 'Other']),
  flatOrHouse: z.string().trim().min(3, 'Enter flat, floor, or house number'),
  streetArea: z.string().trim().min(4, 'Enter street, society, or locality'),
  landmark: z.string().trim().optional(),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
});

export const postJobSchema = z.object({
  categoryId: z.string().min(1, 'Select a service category'),
  title: z.string().trim().min(6, 'Describe your job title in at least 6 characters'),
  description: z.string().trim().min(15, 'Add more details so professionals can quote accurately'),
  estimatedBudget: z
    .string()
    .trim()
    .refine((v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= 100), {
      message: 'Budget must be at least ₹100',
    }),
  preferredDate: z.string().min(1, 'Select a preferred date'),
  urgency: z.enum(['flexible', 'this-week', 'urgent']),
});

export const reviewSchema = z.object({
  rating: z.number().min(1, 'Select a star rating').max(5),
  comment: z.string().trim().min(10, 'Write at least 10 characters about your experience'),
});

export const complaintSchema = z.object({
  bookingId: z.string().min(1, 'Select the related booking'),
  subject: z.string().trim().min(5, 'Add a short subject line'),
  description: z.string().trim().min(15, 'Describe what went wrong so support can help'),
});
