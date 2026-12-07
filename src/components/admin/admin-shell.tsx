'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Bell, ChevronDown, LogOut, Menu, ShieldAlert } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ADMIN_NAV } from '@/features/admin/nav';
import { useAuth } from '@/features/auth/use-auth';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const can = useCan();

  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const group of ADMIN_NAV) {
      initial[group.section] = true;
    }
    return initial;
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <nav className="space-y-4 px-3 py-4" aria-label="Admin">
      {ADMIN_NAV.map((group) => {
        const items = group.items.filter((i) => can(...i.permissions));
        if (!items.length) return null;

        const isOverview = group.section === 'Overview';
        if (isOverview) {
          return (
            <div key={group.section} className="space-y-1">
              {items.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition',
                      active
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                    )}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={1.8} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          );
        }

        const isOpen = openSections[group.section] ?? true;
        const hasActive = items.some((i) => pathname === i.href || pathname.startsWith(`${i.href}/`));

        return (
          <div key={group.section} className="space-y-1">
            <button
              type="button"
              onClick={() => toggleSection(group.section)}
              aria-expanded={isOpen}
              className={cn(
                'group flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition select-none',
                hasActive
                  ? 'text-foreground font-bold'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
              )}
            >
              <span className="flex items-center gap-1.5">
                {hasActive && <span className="size-1.5 rounded-full bg-primary" />}
                {group.section}
              </span>
              <ChevronDown
                className={cn(
                  'size-3.5 transition-transform duration-200 text-muted-foreground/70 group-hover:text-foreground',
                  isOpen ? 'rotate-0' : '-rotate-90'
                )}
              />
            </button>

            {isOpen && (
              <div className="space-y-0.5 pl-1">
                {items.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition',
                        active
                          ? 'bg-muted font-medium text-foreground'
                          : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                      )}
                    >
                      <Icon className="size-4 shrink-0" strokeWidth={1.7} />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

interface Notification {
  id: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

function NotificationsBell() {
  const qc = useQueryClient();
  const router = useRouter();
  const { data } = useQuery({ queryKey: ['notifications'], queryFn: () => api.get<{ items: Notification[]; unread: number }>('/notifications'), refetchInterval: 60_000 });
  return (
    <Popover>
      <PopoverTrigger className="relative grid size-9 place-items-center rounded-md hover:bg-muted" aria-label={`Notifications${data?.unread ? `, ${data.unread} unread` : ''}`}>
        <Bell className="size-4" />
        {!!data?.unread && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-500" />}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-medium">Notifications</p>
          {!!data?.unread && (
            <button type="button" className="text-xs underline" onClick={async () => { await api.post('/notifications/read', {}); void qc.invalidateQueries({ queryKey: ['notifications'] }); }}>
              Mark all read
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {!data?.items.length ? (
            <p className="p-6 text-center text-sm text-muted-foreground">You’re all caught up.</p>
          ) : (
            data.items.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={async () => {
                  if (!n.readAt) await api.post('/notifications/read', { ids: [n.id] }).catch(() => undefined);
                  void qc.invalidateQueries({ queryKey: ['notifications'] });
                  if (n.link) router.push(n.link);
                }}
                className={cn('block w-full border-b px-4 py-3 text-left text-sm last:border-0 hover:bg-muted/50', !n.readAt && 'bg-muted/30')}
              >
                <p className={cn(!n.readAt && 'font-medium')}>{n.title}</p>
                {n.body && <p className="line-clamp-2 text-xs text-muted-foreground">{n.body}</p>}
                <p className="mt-1 text-[11px] text-muted-foreground">{formatDateTime(n.createdAt)}</p>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, status, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (status === 'anonymous') router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pathname, router]);

  if (isLoading || !user) {
    return <div className="grid min-h-screen place-items-center"><div className="size-6 animate-spin rounded-full border-2 border-muted border-t-foreground" aria-label="Loading" /></div>;
  }
  if (user.type !== 'STAFF') {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div className="space-y-3">
          <ShieldAlert className="mx-auto size-8 text-muted-foreground" />
          <p className="font-medium">This area is for staff only.</p>
          <Link href="/" className="text-sm underline">Back to the shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto border-r bg-background lg:block">
          <Link href="/admin/dashboard" className="flex h-16 items-center gap-3 border-b px-4 transition hover:bg-muted/40">
            <div className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/20 shadow-sm">
              <Image src="/logo.png" alt="Dawatut Sunnah" fill sizes="36px" className="object-contain p-0.5" priority unoptimized />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif font-bold text-sm leading-tight text-foreground truncate">Dawatut Sunnah</span>
              <span className="text-[10px] font-bold tracking-wider text-primary">ADMIN PANEL</span>
            </div>
          </Link>
          <SidebarNav />
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 overflow-y-auto p-0">
            <SheetTitle className="flex h-16 items-center gap-3 border-b px-4">
              <Link href="/admin/dashboard" className="flex items-center gap-3">
                <div className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/20 shadow-sm">
                  <Image src="/logo.png" alt="Dawatut Sunnah" fill sizes="36px" className="object-contain p-0.5" unoptimized />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-serif font-bold text-sm leading-tight text-foreground truncate">Dawatut Sunnah</span>
                  <span className="text-[10px] font-bold tracking-wider text-primary">ADMIN PANEL</span>
                </div>
              </Link>
            </SheetTitle>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
          <button type="button" className="grid size-9 place-items-center rounded-md hover:bg-muted lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <Menu className="size-4" />
          </button>
          <Link href="/" target="_blank" className="hidden text-sm text-muted-foreground hover:text-foreground sm:block">View store ↗</Link>
          <div className="ml-auto flex items-center gap-1">
            <NotificationsBell />
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted" aria-label="Account menu">
                <span className="grid size-7 place-items-center rounded-full bg-foreground text-xs font-medium text-background">{user.name.slice(0, 1).toUpperCase()}</span>
                <span className="hidden text-sm md:block">{user.name}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <p className="text-sm">{user.name}</p>
                    <p className="text-xs font-normal text-muted-foreground">{user.isSuperAdmin ? 'Super Admin' : user.roles.map((r) => r.name).join(', ')}</p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout('/admin/login')}>
                  <LogOut className="size-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
