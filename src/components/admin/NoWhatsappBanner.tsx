'use client';

import Link from 'next/link';
import { MessageCircleWarning } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';

function Banner({ onGoToWhatsapp }: { onGoToWhatsapp?: () => void }) {
  const actionCls =
    'ml-8 sm:ml-0 inline-flex h-11 md:h-9 shrink-0 items-center justify-center rounded-lg bg-amber-400 px-4 text-sm font-semibold text-black hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';
  return (
    <div
      role="status"
      className="flex flex-col items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex gap-3">
        <MessageCircleWarning className="mt-0.5 h-5 w-5 shrink-0 text-amber-800 dark:text-amber-300" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">O site está sem botão de WhatsApp</p>
          <p className="text-sm text-foreground/80">Cadastre um contato para os visitantes falarem com você.</p>
        </div>
      </div>
      {onGoToWhatsapp ? (
        <button type="button" onClick={onGoToWhatsapp} className={actionCls}>
          Cadastrar WhatsApp
        </button>
      ) : (
        <Link href="/admin/site#whatsapp" className={actionCls}>
          Cadastrar WhatsApp
        </Link>
      )}
    </div>
  );
}

/**
 * Warns the realtor when the public site has no WhatsApp contact (so no
 * floating button, no "falar com corretor" links).
 * Pass `contactsCount` when the caller already has the settings in hand.
 */
export default function NoWhatsappBanner({
  contactsCount,
  onGoToWhatsapp,
}: {
  contactsCount?: number;
  onGoToWhatsapp?: () => void;
}) {
  if (contactsCount !== undefined) {
    return contactsCount === 0 ? <Banner onGoToWhatsapp={onGoToWhatsapp} /> : null;
  }
  return <FetchingBanner />;
}

function FetchingBanner() {
  const { data } = trpc.site.getSettings.useQuery(undefined, { refetchOnWindowFocus: false });
  if (!data || data.whatsapp.contacts.length > 0) return null;
  return <Banner />;
}
