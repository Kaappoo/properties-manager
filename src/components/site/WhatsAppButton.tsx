'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { X, ChevronRight } from 'lucide-react';
import { formatPhone, whatsappLink, type WhatsappContact } from '@/lib/site/settings';
import { cn } from '@/lib/utils';
import WhatsAppIcon from './WhatsAppIcon';
import { trackWhatsappClick } from './trackEvent';

type Props = {
  contacts: WhatsappContact[];
  message: string;
  propertyId?: string;
  label?: string;
  variant?: 'solid' | 'outline' | 'floating' | 'link';
  className?: string;
  /**
   * Rendered instead when no WhatsApp contact is configured, so the call to
   * action never silently disappears (e.g. scroll to the lead form).
   */
  fallback?: { href: string; label: string; className?: string };
};

const WA_GREEN = 'bg-[#25D366] hover:bg-[#1ebe5b] text-white';

/**
 * Opens WhatsApp. With one contact it links straight to the chat; with several
 * it shows a small chooser so the visitor picks who to talk to.
 * The chooser is portalled into the themed site root (not <body>) so it keeps the
 * site colours and isn't trapped by parents with backdrop-filter/transform.
 */
export default function WhatsAppButton({
  contacts,
  message,
  propertyId,
  label = 'Falar no WhatsApp',
  variant = 'solid',
  className,
  fallback,
}: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (contacts.length === 0) {
    if (!fallback) return null;
    return (
      <Link
        href={fallback.href}
        className={cn(
          'inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[var(--radius)] font-semibold border border-current transition-opacity hover:opacity-80',
          className,
          fallback.className,
        )}
      >
        {fallback.label}
      </Link>
    );
  }

  const base =
    variant === 'floating'
      ? cn(
          'wa-floating fixed bottom-5 right-5 z-40 h-14 w-14 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-105',
          WA_GREEN,
        )
      : variant === 'outline'
        ? 'inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[var(--radius)] border border-[#25D366] text-[#1a9e4b] font-semibold hover:bg-[#25D366]/10 transition-colors'
        : variant === 'link'
          ? 'inline-flex items-center gap-2 font-semibold text-foreground hover:text-primary'
          : cn(
              'inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[var(--radius)] font-semibold shadow-sm transition-colors',
              WA_GREEN,
            );

  const content =
    variant === 'floating' ? (
      <>
        <WhatsAppIcon className="w-7 h-7" />
        <span className="sr-only">{label}</span>
      </>
    ) : (
      <>
        <WhatsAppIcon />
        {label}
      </>
    );

  if (contacts.length === 1) {
    const c = contacts[0];
    return (
      <a
        href={whatsappLink(c.phone, message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWhatsappClick({ contact: c.name, propertyId })}
        className={cn(base, className)}
      >
        {content}
      </a>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(base, className)} aria-haspopup="dialog">
        {content}
      </button>
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Escolha com quem falar"
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/50 cursor-default"
              aria-label="Fechar"
              onClick={() => setOpen(false)}
            />
            <div className="relative w-full sm:max-w-sm bg-card text-card-foreground border border-border rounded-t-2xl sm:rounded-[var(--radius)] shadow-xl p-5 animate-in fade-in slide-in-from-bottom-4 duration-200">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-heading text-lg font-semibold">Com quem você quer falar?</p>
                  <p className="text-sm text-muted-foreground">Escolha um contato para abrir o WhatsApp.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="-m-1.5 p-2.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ul className="space-y-2">
                {contacts.map((c) => (
                  <li key={c.id}>
                    <a
                      href={whatsappLink(c.phone, message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        trackWhatsappClick({ contact: c.name, propertyId });
                        setOpen(false);
                      }}
                      className="flex items-center gap-3 rounded-[var(--radius)] border border-border p-3 hover:border-[#25D366] hover:bg-muted transition-colors"
                    >
                      <span className="h-10 w-10 rounded-full bg-[#25D366] text-white flex items-center justify-center font-semibold shrink-0">
                        {c.name.charAt(0).toUpperCase()}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-medium truncate">{c.name}</span>
                        <span className="block text-xs text-muted-foreground truncate">
                          {c.role ? `${c.role} · ` : ''}
                          {formatPhone(c.phone)}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>,
          document.querySelector('.site-theme') ?? document.body,
        )}
    </>
  );
}
