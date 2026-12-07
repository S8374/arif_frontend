export interface Supplier { id: string; code: string; name: string; contactPerson: string | null; email: string | null; phone: string | null; address: string | null; taxId: string | null; notes: string | null; isActive: boolean; totalPurchased: string; totalPaid: string; outstanding: string }

export const supplierFields = [
  { name: 'name', label: 'Name', type: 'text' as const, required: true },
  { name: 'contactPerson', label: 'Contact person', type: 'text' as const },
  { name: 'phone', label: 'Phone', type: 'tel' as const },
  { name: 'email', label: 'Email', type: 'email' as const },
  { name: 'address', label: 'Address', type: 'text' as const, full: true },
  { name: 'taxId', label: 'Tax / BIN', type: 'text' as const },
  { name: 'notes', label: 'Notes', type: 'textarea' as const },
  { name: 'isActive', label: 'Active', type: 'switch' as const },
];

