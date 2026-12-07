'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { FieldDef } from '@/components/admin/entity-form-dialog';

export interface Department { id: string; name: string; code: string; description: string | null; isActive: boolean; employeeCount: number; designations: { id: string; title: string }[] }
export interface Employee {
  id: string; employeeCode: string; fullName: string; photoUrl: string | null; email: string | null; phone: string; address: string | null; emergencyContactName: string | null; emergencyContactPhone: string | null;
  departmentId: string | null; designationId: string | null; joiningDate: string; employmentType: string; status: string; notes: string | null;
  department: { id: string; name: string } | null; designation: { id: string; title: string } | null; user: { id: string; email: string } | null;
  // Present only with employees.sensitive.view
  baseSalary?: string; salaryPaymentMethod?: string; bankName?: string | null; bankAccountName?: string | null; bankAccountNumber?: string | null; bankBranch?: string | null;
}

export const useDepartments = () => useQuery({ queryKey: ['departments'], queryFn: () => api.get<Department[]>('/employees/departments'), staleTime: 60_000 });
export const useEmployeeOptions = () =>
  useQuery({ queryKey: ['employees', 'options'], queryFn: () => api.list<Employee>('/employees', { pageSize: 100, status: 'ACTIVE' }), staleTime: 60_000, select: (d) => d.items.map((e) => ({ value: e.id, label: `${e.fullName} (${e.employeeCode})` })) });

export const EMPLOYMENT_TYPES = [{ value: 'FULL_TIME', label: 'Full time' }, { value: 'PART_TIME', label: 'Part time' }, { value: 'CONTRACT', label: 'Contract' }, { value: 'INTERN', label: 'Intern' }];
export const EMPLOYMENT_STATUSES = [{ value: 'ACTIVE', label: 'Active' }, { value: 'PROBATION', label: 'Probation' }, { value: 'ON_LEAVE', label: 'On leave' }, { value: 'RESIGNED', label: 'Resigned' }, { value: 'TERMINATED', label: 'Terminated' }];

export function employeeFields(departments: Department[], sensitive: boolean): FieldDef[] {
  const designations = departments.flatMap((d) => d.designations.map((x) => ({ value: x.id, label: `${x.title} — ${d.name}` })));
  return [
    { name: 'fullName', label: 'Full name', type: 'text', required: true },
    { name: 'phone', label: 'Phone', type: 'tel', required: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'joiningDate', label: 'Joining date', type: 'date', required: true },
    { name: 'departmentId', label: 'Department', type: 'select', options: departments.map((d) => ({ value: d.id, label: d.name })) },
    { name: 'designationId', label: 'Designation', type: 'select', options: designations },
    { name: 'employmentType', label: 'Employment type', type: 'select', required: true, options: EMPLOYMENT_TYPES },
    { name: 'status', label: 'Status', type: 'select', required: true, options: EMPLOYMENT_STATUSES },
    { name: 'address', label: 'Address', type: 'text', full: true },
    { name: 'emergencyContactName', label: 'Emergency contact', type: 'text' },
    { name: 'emergencyContactPhone', label: 'Emergency phone', type: 'tel' },
    { name: 'photoUrl', label: 'Photo', type: 'file', accept: 'image/jpeg,image/png,image/webp' },
    ...(sensitive
      ? ([
          { name: 'baseSalary', label: 'Monthly salary (৳)', type: 'money', required: true },
          { name: 'salaryPaymentMethod', label: 'Salary paid by', type: 'select', required: true, options: [{ value: 'BANK_TRANSFER', label: 'Bank transfer' }, { value: 'CASH', label: 'Cash' }, { value: 'BKASH', label: 'bKash' }, { value: 'NAGAD', label: 'Nagad' }] },
          { name: 'bankName', label: 'Bank', type: 'text' },
          { name: 'bankBranch', label: 'Branch', type: 'text' },
          { name: 'bankAccountName', label: 'Account name', type: 'text' },
          { name: 'bankAccountNumber', label: 'Account number', type: 'text' },
        ] as FieldDef[])
      : []),
    { name: 'notes', label: 'Notes', type: 'textarea' },
  ];
}
