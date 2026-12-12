'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import React, { useState } from 'react';
import { trpc } from './client';

import { SessionProvider } from 'next-auth/react';
import { TenantProvider } from '@/lib/tenant-context';
import type { Tenant } from '@/lib/tenant';

export default function Provider({ children, tenant }: { children: React.ReactNode; tenant: Tenant | null }) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: '/api/trpc',
        }),
      ],
    })
  );

  return (
    <SessionProvider>
      <TenantProvider tenant={tenant}>
        <trpc.Provider client={trpcClient} queryClient={queryClient}>
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        </trpc.Provider>
      </TenantProvider>
    </SessionProvider>
  );
}

