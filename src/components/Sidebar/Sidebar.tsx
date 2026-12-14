'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  PlusCircle,
  Users,
  Globe,
  Inbox,
  ExternalLink,
  LogOut,
  ChevronRight,
  Shield,
  Menu,
  X,
} from 'lucide-react';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useTenant } from '@/lib/tenant-context';

const baseMenuItems = [
  { icon: Building2, label: 'Imóveis', href: '/admin' },
  { icon: Users, label: 'Construtoras', href: '/admin/construtoras' },
  { icon: PlusCircle, label: 'Novo imóvel', href: '/admin/cadastro' },
  { icon: Inbox, label: 'Contatos do Site', href: '/admin/leads' },
  { icon: Globe, label: 'Configurar Site', href: '/admin/site' },
];

/** The agency's logo (or initials tile) and name, as on its public site. */
function BrandMark({ name, short, logoUrl, large = false }: { name: string; short: string; logoUrl?: string | null; large?: boolean }) {
  return (
    <Link href="/admin" className="flex min-w-0 min-h-11 items-center gap-3" aria-label={`${name} - painel`}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- any logo host the agency uses, small and above the fold
        <img src={logoUrl} alt={name} className={`${large ? 'h-10' : 'h-9'} w-auto max-w-[11rem] object-contain`} />
      ) : (
        <>
          <span className="h-9 min-w-9 px-1.5 rounded-[var(--radius)] bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
            {short}
          </span>
          <span className={`font-heading font-bold tracking-tight text-foreground truncate ${large ? 'text-lg' : 'text-base'}`}>{name}</span>
        </>
      )}
    </Link>
  );
}

export default function Sidebar({ user }: { user?: { name?: string | null; email?: string | null; isAdminn?: boolean | null } | null }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const tenant = useTenant();

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
  }

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Mobile drawer: Esc closes, page behind does not scroll, focus moves in and back out.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => closeButtonRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const menuButton = menuButtonRef.current;
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      menuButton?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const brandName = tenant?.name || 'Painel';
  const brandLogo = tenant?.logoShort || brandName.charAt(0);

  const menuItems = [...baseMenuItems];
  if (user?.isAdminn) {
    menuItems.push({ icon: Shield, label: 'Usuários', href: '/admin/users' });
  }

  return (
    <>
      {/* Mobile Top Header */}
      <div className="md:hidden flex h-16 w-full items-center justify-between px-6 bg-sidebar border-b border-border shrink-0 z-40">
        <BrandMark name={brandName} short={brandLogo} logoUrl={tenant?.logoUrl} />
        <button
          ref={menuButtonRef}
          onClick={() => setIsOpen(true)}
          aria-expanded={isOpen}
          aria-controls="admin-sidebar"
          className="-mr-2 flex h-11 w-11 items-center justify-center text-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-xl transition-colors"
          aria-label="Abrir menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Backdrop for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity"
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        id="admin-sidebar"
        aria-label="Menu do painel"
        className={`
          w-72 max-w-[85vw] md:w-64 bg-sidebar border-r border-border flex flex-col z-50
          fixed inset-y-0 left-0 duration-300 transform
          ${isOpen ? 'translate-x-0 visible transition-transform' : '-translate-x-full invisible transition-[transform,visibility]'}
          md:static md:translate-x-0 md:visible md:h-screen md:sticky md:top-0 md:flex
        `}
      >
        {/* Logo and Close Button */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <BrandMark name={brandName} short={brandLogo} logoUrl={tenant?.logoUrl} large />
          <button
            ref={closeButtonRef}
            onClick={() => setIsOpen(false)}
            className="md:hidden -mr-2 flex h-11 w-11 items-center justify-center text-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors"
            aria-label="Fechar menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto mt-4">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`
                  flex items-center justify-between px-4 py-3 rounded-xl transition-all group
                  ${isActive
                    ? 'bg-primary/10 text-primary-ink border border-primary/20'
                    : 'text-foreground/70 hover:text-foreground hover:bg-foreground/5 border border-transparent'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary-ink' : 'text-foreground/60 group-hover:text-foreground/80'}`} />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4" />}
              </Link>
            );
          })}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-foreground/70 hover:text-foreground hover:bg-foreground/5 border border-transparent transition-all group"
          >
            <ExternalLink className="w-5 h-5 text-foreground/60 group-hover:text-foreground/80" />
            <span className="text-sm font-medium">Ver Site</span>
          </a>
        </nav>

        {/* User Profile / Logout */}
        <div className="p-4 border-t border-border space-y-4">
          {user ? (
            <div className="bg-foreground/5 rounded-2xl p-4 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/40 to-amber-500/40 border border-border flex items-center justify-center text-sm font-bold text-foreground uppercase">
                  {user.name?.[0] || user.email?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{user.name || 'Broker'}</p>
                  <p className="text-xs text-foreground/60 truncate">{user.email}</p>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => signOut()}
                className="w-full text-xs hover:bg-red-500/10 hover:text-red-800 dark:hover:text-red-400 hover:border-red-500/20 rounded-md"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair do Sistema
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Link
                href="/login"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary-dark transition-all"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-foreground/5 border border-border text-foreground/70 text-xs font-medium hover:bg-foreground/10 transition-all"
              >
                Registrar
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
