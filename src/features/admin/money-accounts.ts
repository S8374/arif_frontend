'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';

export interface MoneyAccount {
  id: string;
  name: string;
  kind: 'CASH' | 'BANK' | 'MOBILE_WALLET';
  balance: string;
  isActive: boolean;
  bankName: string | null;
  accountNumber: string | null;
  branch: string | null;
  ledgerAccount: { id: string; code: string };
}

export function useMoneyAccounts() {
  return useQuery({ queryKey: ['money-accounts'], queryFn: () => api.get<MoneyAccount[]>('/finance/money-accounts'), staleTime: 30_000 });
}
