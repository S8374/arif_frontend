import { z } from 'zod';
import { bdPhone } from './common';

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(100),
  phone: bdPhone,
  email: z.union([z.literal(''), z.email('Enter a valid email')]).optional(),
  line1: z.string().trim().min(3, 'Enter your street address').max(200),
  line2: z.string().trim().max(200).optional(),
  area: z.string().trim().min(2, 'Enter your area / thana').max(80),
  district: z.string().min(2, 'Select your district'),
  shippingMethodId: z.string().optional(),
  paymentMethod: z.enum(['CASH_ON_DELIVERY', 'SSLCOMMERZ']),
  notes: z.string().trim().max(500).optional(),
  saveAddress: z.boolean().optional(),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
