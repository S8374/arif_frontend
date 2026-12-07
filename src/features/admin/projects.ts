export interface ProjectRow { id: string; code: string; name: string; status: string; budget: string | null; spent: string; remainingBudget: string | null; budgetUsedPercent: number | null; progressPercent: number; department: { name: string } | null; _count?: { members: number } }
export const PROJECT_STATUSES = [{ value: 'PLANNING', label: 'Planning' }, { value: 'ACTIVE', label: 'Active' }, { value: 'ON_HOLD', label: 'On hold' }, { value: 'COMPLETED', label: 'Completed' }, { value: 'CANCELLED', label: 'Cancelled' }];

