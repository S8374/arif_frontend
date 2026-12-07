import {
  BarChart3, Boxes, Building2, CalendarCheck, FileText, FolderKanban, LayoutDashboard, Landmark, PiggyBank, Receipt, Settings,
  ShieldCheck, ShoppingCart, Shirt, Tags, Truck, UserCog, Users, Wallet, Warehouse, BookOpen, Star, Megaphone, ScrollText,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Shown if the user holds ANY of these permissions. */
  permissions: string[];
}

export const ADMIN_NAV: { section: string; items: NavItem[] }[] = [
  { section: 'Overview', items: [{ href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, permissions: ['dashboard.view'] }] },
  {
    section: 'Commerce',
    items: [
      { href: '/admin/orders', label: 'Orders', icon: ShoppingCart, permissions: ['orders.view'] },
      { href: '/admin/products', label: 'Products', icon: Shirt, permissions: ['products.view'] },
      { href: '/admin/categories', label: 'Categories', icon: Tags, permissions: ['categories.manage'] },
      { href: '/admin/customers', label: 'Customers', icon: Users, permissions: ['customers.view'] },
      { href: '/admin/coupons', label: 'Coupons', icon: Megaphone, permissions: ['coupons.manage'] },
      { href: '/admin/reviews', label: 'Reviews', icon: Star, permissions: ['reviews.manage'] },
    ],
  },
  {
    section: 'Operations',
    items: [
      { href: '/admin/inventory', label: 'Inventory', icon: Boxes, permissions: ['inventory.view'] },
      { href: '/admin/warehouses', label: 'Warehouses', icon: Warehouse, permissions: ['inventory.view'] },
      { href: '/admin/suppliers', label: 'Suppliers', icon: Truck, permissions: ['suppliers.view'] },
      { href: '/admin/purchases', label: 'Purchases', icon: Receipt, permissions: ['purchases.view'] },
      { href: '/admin/projects', label: 'Projects', icon: FolderKanban, permissions: ['projects.view'] },
    ],
  },
  {
    section: 'People',
    items: [
      { href: '/admin/employees', label: 'Employees', icon: UserCog, permissions: ['employees.view'] },
      { href: '/admin/departments', label: 'Departments', icon: Building2, permissions: ['employees.view'] },
      { href: '/admin/attendance', label: 'Attendance', icon: CalendarCheck, permissions: ['attendance.view'] },
      { href: '/admin/payroll', label: 'Payroll', icon: Wallet, permissions: ['payroll.view'] },
    ],
  },
  {
    section: 'Finance',
    items: [
      { href: '/admin/finance', label: 'Finance overview', icon: Landmark, permissions: ['finance.view'] },
      { href: '/admin/expenses', label: 'Expenses', icon: FileText, permissions: ['expenses.view', 'expenses.create'] },
      { href: '/admin/investments', label: 'Investments', icon: PiggyBank, permissions: ['investments.view'] },
      { href: '/admin/accounting', label: 'Accounting', icon: BookOpen, permissions: ['accounting.view'] },
      { href: '/admin/reports', label: 'Reports', icon: BarChart3, permissions: ['reports.view'] },
    ],
  },
  {
    section: 'System',
    items: [
      { href: '/admin/settings', label: 'Settings & CMS', icon: Settings, permissions: ['settings.manage', 'cms.manage', 'shipping.manage'] },
      { href: '/admin/users', label: 'Staff & roles', icon: ShieldCheck, permissions: ['users.manage'] },
      { href: '/admin/audit-logs', label: 'Audit log', icon: ScrollText, permissions: ['audit.view'] },
    ],
  },
];
