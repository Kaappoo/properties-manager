import { auth } from '@/auth';
import { headers } from 'next/headers';

export const createContext = async () => {
  const session = await auth();
  const headersList = await headers();
  const tenantId = headersList.get('x-tenant-id') || null;

  return {
    session,
    tenantId,
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;

