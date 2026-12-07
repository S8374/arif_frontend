import { describe, expect, it } from 'vitest';
import { checkoutSchema } from '@/lib/validations/checkout';
import { registerSchema } from '@/lib/validations/auth';
import { bdPhone } from '@/lib/validations/common';

const valid = { name: 'Rahim', phone: '01712345678', email: '', line1: 'House 1, Road 2', area: 'Dhanmondi', district: 'Dhaka', paymentMethod: 'CASH_ON_DELIVERY' as const };

describe('Bangladeshi phone validation', () => {
  it.each(['01712345678', '+8801712345678', '8801912345678'])('accepts %s', (p) => expect(bdPhone.safeParse(p).success).toBe(true));
  it.each(['0171234567', '01212345678', '1712345678', 'abc'])('rejects %s', (p) => expect(bdPhone.safeParse(p).success).toBe(false));
});

describe('checkout schema', () => {
  it('accepts a complete guest checkout with no email', () => expect(checkoutSchema.safeParse(valid).success).toBe(true));
  it('requires a district', () => {
    const r = checkoutSchema.safeParse({ ...valid, district: '' });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(['district']);
  });
  it('rejects malformed email but allows empty', () => {
    expect(checkoutSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, email: 'a@b.co' }).success).toBe(true);
  });
  it('only allows supported payment methods', () => expect(checkoutSchema.safeParse({ ...valid, paymentMethod: 'BITCOIN' }).success).toBe(false));
});

describe('register schema', () => {
  const base = { name: 'Rahim', email: 'r@x.dev', phone: '01712345678', password: 'Secret123', confirm: 'Secret123' };
  it('accepts matching strong passwords', () => expect(registerSchema.safeParse(base).success).toBe(true));
  it('flags mismatched confirmation on the confirm field', () => {
    const r = registerSchema.safeParse({ ...base, confirm: 'Different1' });
    expect(r.error?.issues[0]?.path).toEqual(['confirm']);
  });
  it('requires a letter and a digit', () => {
    expect(registerSchema.safeParse({ ...base, password: '12345678', confirm: '12345678' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: 'abcdefgh', confirm: 'abcdefgh' }).success).toBe(false);
  });
});
