'use client';

import { PageHeader } from '@/components/admin/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GeneralSettings } from '@/features/admin/settings/general-settings';
import { Banners, HomepageSections, Inbox, Menus, Pages, ShippingMethods } from '@/features/admin/settings/cms-settings';
import { useCan } from '@/hooks/use-can';

export default function SettingsPage() {
  const can = useCan();
  const tabs = [
    can('settings.manage') && ['general', 'Store settings', <GeneralSettings key="g" />],
    can('cms.manage') && ['homepage', 'Homepage', <HomepageSections key="h" />],
    can('cms.manage') && ['banners', 'Banners', <Banners key="b" />],
    can('cms.manage') && ['pages', 'Pages', <Pages key="p" />],
    can('cms.manage') && ['menus', 'Menus', <Menus key="m" />],
    can('shipping.manage') && ['shipping', 'Delivery charges', <ShippingMethods key="s" />],
    can('cms.manage') && ['inbox', 'Inbox', <Inbox key="i" />],
  ].filter(Boolean) as [string, string, React.ReactNode][];
  if (!tabs.length) return <p className="text-sm text-muted-foreground">You don’t have access to settings.</p>;
  return (
    <div>
      <PageHeader title="Settings & CMS" description="Manage the storefront without touching code." />
      <Tabs defaultValue={tabs[0]![0]}>
        <TabsList className="flex-wrap">{tabs.map(([k, l]) => <TabsTrigger key={k} value={k}>{l}</TabsTrigger>)}</TabsList>
        {tabs.map(([k, , c]) => <TabsContent key={k} value={k} className="mt-4">{c}</TabsContent>)}
      </Tabs>
    </div>
  );
}
