'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';

export interface Warehouse { id: string; code: string; name: string; address: string | null; phone: string | null; isActive: boolean; isDefault: boolean }
export const useWarehouses = () => useQuery({ queryKey: ['warehouses'], queryFn: () => api.get<Warehouse[]>('/inventory/warehouses'), staleTime: 60_000 });
