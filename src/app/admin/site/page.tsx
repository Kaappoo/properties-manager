'use client';

import { trpc } from '@/lib/trpc/client';
import { Loader2 } from 'lucide-react';
import SiteSettingsEditor from './SiteSettingsEditor';

export default function SiteSettingsPage() {
  const { data, isLoading, error } = trpc.site.getSettings.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary-ink animate-spin" />
      </div>
    );
  }
  if (error || !data) {
    return <div className="p-8 text-red-800 dark:text-red-400">Não foi possível carregar as configurações: {error?.message}</div>;
  }
  return <SiteSettingsEditor initial={data} />;
}
