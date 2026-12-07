'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { EntityFormDialog, useEditing } from '@/components/admin/entity-form-dialog';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDateTime, humanize } from '@/lib/format';
import { useAuthStore } from '@/stores/auth-store';

interface Role { id: string; name: string; slug: string; description: string | null; isSystem: boolean; userCount: number; permissions: string[] }
interface Staff { id: string; name: string; email: string; phone: string | null; status: string; lastLoginAt: string | null; roles: { role: { id: string; name: string; slug: string } }[] }
interface Perm { key: string; description: string; module: string }

function RoleEditor({ role, perms, onClose }: { role: Role | 'new'; perms: Perm[]; onClose: () => void }) {
  const qc = useQueryClient();
  const isNew = role === 'new';
  const [name, setName] = useState(isNew ? '' : role.name);
  const [selected, setSelected] = useState<Set<string>>(new Set(isNew ? [] : role.permissions));
  const modules = [...new Set(perms.map((p) => p.module))];
  const locked = !isNew && role.slug === 'super-admin';
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader><DialogTitle>{isNew ? 'New role' : `Role: ${role.name}`}</DialogTitle></DialogHeader>
        {locked ? <p className="text-sm text-muted-foreground">Super Admin always has every permission and cannot be edited.</p> : (
          <>
            <Input aria-label="Role name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Role name" disabled={!isNew && role.isSystem} />
            <div className="grid gap-4 sm:grid-cols-2">
              {modules.map((m) => {
                const mp = perms.filter((p) => p.module === m);
                const all = mp.every((p) => selected.has(p.key));
                return (
                  <fieldset key={m} className="space-y-1.5 rounded-md border p-3">
                    <legend className="px-1 text-xs font-medium uppercase tracking-wider">
                      <label className="flex items-center gap-1.5"><Checkbox checked={all} onCheckedChange={(c) => setSelected((s) => { const n = new Set(s); mp.forEach((p) => (c ? n.add(p.key) : n.delete(p.key))); return n; })} />{humanize(m)}</label>
                    </legend>
                    {mp.map((p) => (
                      <label key={p.key} className="flex items-start gap-2 text-sm">
                        <Checkbox className="mt-0.5" checked={selected.has(p.key)} onCheckedChange={(c) => setSelected((s) => { const n = new Set(s); if (c) n.add(p.key); else n.delete(p.key); return n; })} />
                        <span>{p.description}<code className="block text-[10px] text-muted-foreground">{p.key}</code></span>
                      </label>
                    ))}
                  </fieldset>
                );
              })}
            </div>
            <div className="flex justify-between">
              {!isNew && !role.isSystem && <ConfirmButton variant="outline" destructive title="Delete role?" confirmLabel="Delete" onConfirm={async () => { try { await api.delete(`/users/roles/${role.id}`); void qc.invalidateQueries({ queryKey: ['roles'] }); onClose(); } catch (e) { toast.error(errorMessage(e)); } }}>Delete role</ConfirmButton>}
              <Button className="ml-auto" disabled={name.trim().length < 2} onClick={async () => {
                try {
                  const body = { name, permissions: [...selected] };
                  if (isNew) await api.post('/users/roles', body); else await api.put(`/users/roles/${role.id}`, body);
                  toast.success('Role saved');
                  void qc.invalidateQueries({ queryKey: ['roles'] });
                  onClose();
                } catch (e) { toast.error(errorMessage(e)); }
              }}>Save role</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function UsersPage() {
  const qc = useQueryClient();
  const me = useAuthStore((s) => s.user);
  const list = useListState();
  const { data: staff, isLoading } = useQuery({ queryKey: ['staff', list.query], queryFn: () => api.list<Staff>('/users', list.query) });
  const { data: roles } = useQuery({ queryKey: ['roles'], queryFn: () => api.get<Role[]>('/users/roles') });
  const { data: perms } = useQuery({ queryKey: ['permissions'], queryFn: () => api.get<Perm[]>('/users/permissions') });
  const staffEdit = useEditing<Staff>();
  const [roleEdit, setRoleEdit] = useState<Role | 'new' | null>(null);
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const assignable = (roles ?? []).filter((r) => r.slug !== 'super-admin' || me?.isSuperAdmin);
  const openStaff = (s?: Staff) => { setRoleIds(s ? s.roles.map((r) => r.role.id) : []); if (s) staffEdit.edit(s); else staffEdit.create(); };
  const roleChecks = (
    <fieldset className="space-y-1.5 sm:col-span-2">
      <legend className="text-sm font-medium">Roles</legend>
      <div className="grid gap-1.5 sm:grid-cols-2">{assignable.map((r) => (
        <label key={r.id} className="flex items-center gap-2 text-sm"><Checkbox checked={roleIds.includes(r.id)} onCheckedChange={(c) => setRoleIds((ids) => (c ? [...ids, r.id] : ids.filter((x) => x !== r.id)))} />{r.name}</label>
      ))}</div>
    </fieldset>
  );

  return (
    <div>
      <PageHeader title="Staff & roles" description="Who can access the admin, and what each role is allowed to do." />
      <Tabs defaultValue="staff">
        <TabsList><TabsTrigger value="staff">Staff</TabsTrigger><TabsTrigger value="roles">Roles & permissions</TabsTrigger></TabsList>
        <TabsContent value="staff" className="mt-3 space-y-3">
          <div className="flex justify-end"><Button onClick={() => openStaff()}><Plus className="size-4" /> Add staff user</Button></div>
          <DataTable search={{ value: list.searchInput, onChange: list.setSearchInput }} rows={staff?.items} meta={staff?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id} onRowClick={openStaff}
            columns={[
              { key: 'name', header: 'User', cell: (r) => <span>{r.name}<span className="block text-xs text-muted-foreground">{r.email}</span></span> },
              { key: 'roles', header: 'Roles', cell: (r) => r.roles.map((x) => x.role.name).join(', ') },
              { key: 'last', header: 'Last sign-in', cell: (r) => (r.lastLoginAt ? formatDateTime(r.lastLoginAt) : 'Never') },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status === 'ACTIVE' ? 'ACTIVE' : 'ARCHIVED'} /> },
            ]}
          />
        </TabsContent>
        <TabsContent value="roles" className="mt-3 space-y-3">
          <div className="flex justify-end"><Button onClick={() => setRoleEdit('new')}><Plus className="size-4" /> New role</Button></div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {roles?.map((r) => (
              <button key={r.id} type="button" onClick={() => setRoleEdit(r)} className="rounded-lg border bg-background p-4 text-left hover:border-foreground/40">
                <p className="font-medium">{r.name}{r.isSystem && <span className="ml-2 text-[10px] text-muted-foreground">built-in</span>}</p>
                <p className="text-xs text-muted-foreground">{r.description}</p>
                <p className="mt-2 text-xs">{r.slug === 'super-admin' ? 'All permissions' : `${r.permissions.length} permissions`} · {r.userCount} user{r.userCount === 1 ? '' : 's'}</p>
              </button>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      <EntityFormDialog open={staffEdit.open} onOpenChange={staffEdit.setOpen} title={staffEdit.row ? `Edit ${staffEdit.row.name}` : 'New staff user'}
        initial={staffEdit.row ? { name: staffEdit.row.name, suspended: staffEdit.row.status === 'SUSPENDED' } : {}}
        fields={staffEdit.row
          ? [{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'suspended', label: 'Suspended (signs the user out immediately)', type: 'switch', full: true }]
          : [{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'phone', label: 'Phone', type: 'tel' }, { name: 'password', label: 'Temporary password', type: 'text', required: true, hint: 'Min 8 chars incl. a letter and number. Ask them to change it.' }]}
        onSubmit={async (v) => {
          if (!roleIds.length) throw new Error('Select at least one role');
          if (staffEdit.row) await api.patch(`/users/${staffEdit.row.id}`, { name: v.name, status: v.suspended ? 'SUSPENDED' : 'ACTIVE', roleIds });
          else await api.post('/users', { ...v, phone: v.phone ?? undefined, roleIds });
          toast.success('Saved');
          void qc.invalidateQueries({ queryKey: ['staff'] });
          void qc.invalidateQueries({ queryKey: ['roles'] });
        }}>
        {roleChecks}
      </EntityFormDialog>
      {roleEdit && perms && <RoleEditor role={roleEdit} perms={perms} onClose={() => setRoleEdit(null)} />}
    </div>
  );
}
