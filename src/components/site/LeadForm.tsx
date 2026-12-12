'use client';

import { useActionState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { submitLead, type LeadFormState } from '@/app/(site)/actions';
import { trackLeadSubmit } from './trackEvent';

const inputCls =
  'w-full h-11 rounded-[var(--radius)] border border-border bg-background text-foreground px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary';

export default function LeadForm({ propertyId, defaultMessage = '' }: { propertyId?: string; defaultMessage?: string }) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(submitLead, null);
  const pathname = usePathname();
  const tracked = useRef(false);

  useEffect(() => {
    if (state?.ok && !tracked.current) {
      tracked.current = true;
      trackLeadSubmit({ propertyId });
    }
  }, [state, propertyId]);

  if (state?.ok) {
    return (
      <div className="rounded-[var(--radius)] border border-border bg-card p-6 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#25D366] mx-auto mb-3" />
        <p className="font-semibold">{state.message}</p>
      </div>
    );
  }

  const e = state?.errors ?? {};
  return (
    <form action={action} className="space-y-3" noValidate>
      <input type="hidden" name="propertyId" value={propertyId ?? ''} />
      <input type="hidden" name="source" value={pathname} />
      <div className="hidden" aria-hidden="true">
        <label>
          Não preencha <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label htmlFor="lf-name" className="sr-only">Nome</label>
        <input id="lf-name" name="name" required placeholder="Seu nome" autoComplete="name" className={inputCls} aria-invalid={!!e.name} />
        {e.name && <p className="text-xs text-red-500 mt-1">{e.name}</p>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="lf-phone" className="sr-only">Telefone / WhatsApp</label>
          <input id="lf-phone" name="phone" required type="tel" inputMode="tel" placeholder="WhatsApp com DDD" autoComplete="tel" className={inputCls} aria-invalid={!!e.phone} />
          {e.phone && <p className="text-xs text-red-500 mt-1">{e.phone}</p>}
        </div>
        <div>
          <label htmlFor="lf-email" className="sr-only">E-mail</label>
          <input id="lf-email" name="email" type="email" placeholder="E-mail (opcional)" autoComplete="email" className={inputCls} aria-invalid={!!e.email} />
          {e.email && <p className="text-xs text-red-500 mt-1">{e.email}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="lf-message" className="sr-only">Mensagem</label>
        <textarea
          id="lf-message"
          name="message"
          rows={4}
          defaultValue={defaultMessage}
          placeholder="Como podemos ajudar?"
          className={`${inputCls} h-auto py-2.5 resize-none`}
        />
      </div>
      {state && !state.ok && <p className="text-sm text-red-500">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-primary text-primary-foreground font-semibold hover:bg-primary-strong transition-colors disabled:opacity-60"
      >
        {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Enviar mensagem
      </button>
      <p className="text-[11px] text-muted-foreground text-center">Seus dados são usados apenas para retornarmos o contato.</p>
    </form>
  );
}
