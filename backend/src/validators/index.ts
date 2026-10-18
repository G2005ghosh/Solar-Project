import { z } from 'zod';

export const SurveyBookingSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  propertyType: z.enum(['residential', 'commercial', 'industrial']).default('residential'),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
});

export const PaymentOrderSchema = z.object({
  amount: z.number().positive(),
  planId: z.string(),
  currency: z.string().default('INR'),
});

export const LeadCreateSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
  email: z.string().email().optional(),
  city: z.string().optional(),
  monthlyBill: z.number().nonnegative().optional(),
  source: z.string().default('Website Calculator'),
});
