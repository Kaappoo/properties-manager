import type { Tenant } from '@/lib/tenant';

/** Applies the tenant's brand color to the back-office theme variables. */
export default function TenantStyle({ tenant }: { tenant: Tenant | null }) {
  if (!tenant?.primaryColor) return null;
  const vars = ['--primary', '--ring', '--chart-1', '--sidebar-primary', '--sidebar-ring']
    .map((v) => `${v}: ${tenant.primaryColor};`)
    .join(' ');
  return <style dangerouslySetInnerHTML={{ __html: `:root, .dark { ${vars} }` }} />;
}
