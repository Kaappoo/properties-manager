'use client';

import { useActionState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { submitLead, type LeadFormState } from '@/app/(site)/actions';
import { trackLeadSubmit } from './trackEvent';

// 16px text on phones: smaller inputs make iOS Safari zoom in on focus.
const inputCls =
  'w-full h-12 sm:h-11 rounded-[var(--radius)] border border-border bg-background text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary aria-[invalid=true]:border-red-500';
const labelCls = 'block text-sm font-medium mb-1.5';
const errorCls = 'text-sm text-red-500 mt-1.5';

export default function LeadForm({ propertyId, defaultMessage = '' }: { propertyId?: string; defaultMessage?: string }) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(submitLead, null);
  const pathname = usePathname();
  const tracked = useRef(false);

  const formRef = useRef<HTMLFormElement>(null);

  // Send the visitor straight to the first field that needs fixing.
  useEffect(() => {
    if (state && !state.ok && state.errors) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  useEffect(() => {
    if (state?.ok && !tracked.current) {
      tracked.current = true;
      trackLeadSubmit({ propertyId });
    }
  }, [state, propertyId]);

  if (state?.ok) {
    return (
      <div role="status" className="rounded-[var(--radius)] border border-border bg-card p-6 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#25D366] mx-auto mb-3" />
        <p className="font-semibold">{state.message}</p>
      </div>
    );
  }

  const e = state?.errors ?? {};
  const v = state?.values ?? {};
  return (
    <form ref={formRef} action={action} className="space-y-4" noValidate>
      <input type="hidden" name="propertyId" value={propertyId ?? ''} />
      <input type="hidden" name="source" value={pathname} />
      <div className="hidden" aria-hidden="true">
        <label>
          Não preencha <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label htmlFor="lf-name" className={labelCls}>Nome</label>
        <input id="lf-name" name="name" defaultValue={v.name} required placeholder="Como podemos te chamar?" autoComplete="name" className={inputCls} aria-invalid={!!e.name} aria-describedby={e.name ? 'lf-name-error' : undefined} />
        {e.name && <p id="lf-name-error" className={errorCls}>{e.name}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lf-phone" className={labelCls}>WhatsApp ou telefone</label>
          <input id="lf-phone" name="phone" defaultValue={v.phone} required type="tel" inputMode="tel" placeholder="(19) 99999-9999" autoComplete="tel" className={inputCls} aria-invalid={!!e.phone} aria-describedby={e.phone ? 'lf-phone-error' : undefined} />
          {e.phone && <p id="lf-phone-error" className={errorCls}>{e.phone}</p>}
        </div>
        <div>
          <label htmlFor="lf-email" className={labelCls}>
            E-mail <span className="font-normal text-muted-foreground">(opcional)</span>
          </label>
          <input id="lf-email" name="email" defaultValue={v.email} type="email" inputMode="email" placeholder="voce@email.com" autoComplete="email" className={inputCls} aria-invalid={!!e.email} aria-describedby={e.email ? 'lf-email-error' : undefined} />
          {e.email && <p id="lf-email-error" className={errorCls}>{e.email}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="lf-message" className={labelCls}>Mensagem</label>
        <textarea
          id="lf-message"
          name="message"
          rows={4}
          defaultValue={v.message ?? defaultMessage}
          placeholder="Como podemos ajudar?"
          className={`${inputCls} h-auto py-2.5 resize-none`}
        />
      </div>
      {state && !state.ok && (
        <p role="alert" className="text-sm text-red-500">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-primary text-primary-foreground font-semibold hover:bg-primary-strong transition-colors disabled:opacity-60"
      >
        {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Enviar mensagem
      </button>
      <p className="text-xs text-muted-foreground text-center">Seus dados são usados apenas para retornarmos o contato.</p>
    </form>
  );
}
