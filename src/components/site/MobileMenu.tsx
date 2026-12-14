'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Menu, X } from 'lucide-react';

export default function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [prev, setPrev] = useState(pathname);
  if (prev !== pathname) {
    setPrev(pathname);
    setOpen(false);
  }

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="p-2 rounded-[var(--radius)] text-foreground hover:bg-muted"
        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
        aria-expanded={open}
      >
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
      {open && (
        <nav className="absolute left-0 right-0 top-full border-b border-border bg-background shadow-lg" aria-label="Menu">
          <ul className="max-w-7xl mx-auto px-4 py-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block py-3 text-base font-medium border-b border-border last:border-0">
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 pt-2 border-t border-border">
              <Link href="/admin" rel="nofollow" className="flex items-center gap-2 py-3 text-sm font-medium text-muted-foreground hover:text-foreground">
                <Lock className="w-4 h-4" /> Área do corretor
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
