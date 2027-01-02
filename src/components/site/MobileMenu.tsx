'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Menu, X } from 'lucide-react';

export default function MobileMenu({ links, showAdminLink = true }: { links: { href: string; label: string }[]; showAdminLink?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [prev, setPrev] = useState(pathname);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  if (prev !== pathname) {
    setPrev(pathname);
    setOpen(false);
  }

  // While open: Esc closes, the page behind doesn't scroll, focus moves into the menu.
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    firstLinkRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
      toggle?.focus();
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="-mr-1.5 p-2.5 rounded-[var(--radius)] text-foreground hover:bg-muted"
        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
        aria-expanded={open}
        aria-controls="site-mobile-menu"
      >
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
      {open && (
        <>
          {/* Tap anywhere outside the menu to close it. Anchored to the header (not `fixed`):
              the header's backdrop-filter would make a fixed child collapse to its height. */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="absolute inset-x-0 top-full h-[100dvh] z-0 bg-black/50 cursor-default animate-in fade-in duration-150"
            onClick={() => setOpen(false)}
          />
          <nav
            id="site-mobile-menu"
            className="absolute left-0 right-0 top-full z-10 border-b border-border bg-background shadow-lg animate-in slide-in-from-top-2 fade-in duration-150"
            aria-label="Menu"
          >
            <ul className="max-w-7xl mx-auto px-4 py-3">
              {links.map((l, i) => (
                <li key={l.href} className="border-b border-border last:border-0">
                  <Link
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block py-3 text-base font-medium"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              {showAdminLink && (
                <li className="mt-2 pt-2 border-t border-border">
                  <Link
                    href="/admin"
                    rel="nofollow"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 py-3 text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    <Lock className="w-4 h-4" /> Área do corretor
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </>
      )}
    </div>
  );
}
