import { z } from 'zod';

export const SurveyBookingSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(8).optional(),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  city: z.string().optional(),
  pincode: z.string().optional(),
  propertyType: z.enum(['residential', 'commercial', 'industrial']).default('residential'),
  ownership: z.string().optional(),
  roofType: z.string().optional(),
  roofAreaSqft: z.number().nonnegative().optional(),
  shading: z.string().optional(),
  monthlyKwh: z.number().positive().optional(),
  monthlyBill: z.number().nonnegative().optional(),
  desiredKw: z.number().positive().optional(),
  connectionType: z.string().optional(),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
  notes: z.string().optional(),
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
