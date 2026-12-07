import { z } from 'zod';

/** Mirrors the server rule: Bangladeshi mobile, optional +88 / 88 prefix. */
export const bdPhone = z
  .string()
  .trim()
  .regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Enter a valid mobile number, e.g. 01712345678');

export const password = z
  .string()
  .min(8, 'At least 8 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number');
