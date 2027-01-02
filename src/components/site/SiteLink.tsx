import type { ComponentProps } from 'react';
import Link from 'next/link';
import { sitePath } from '@/lib/site/url';

/** Link between public pages. Use it instead of next/link so partner visitors stay in the partner view. */
export default async function SiteLink({ href, ...props }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  return <Link href={await sitePath(href)} {...props} />;
}
