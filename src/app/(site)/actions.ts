'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { db } from '@/db';
import { leads, properties } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

export type LeadFormState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  /** What the visitor typed, so the form can keep it after a failed attempt (React resets form fields after an action). */
  values?: Partial<Record<'name' | 'phone' | 'email' | 'message', string>>;
} | null;

const leadSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(100),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, '').length >= 10, 'Informe um telefone com DDD')
    .pipe(z.string().max(30)),
  email: z.union([z.literal(''), z.string().trim().email('E-mail inválido').max(120)]),
  message: z.string().trim().max(2000),
  propertyId: z.string().max(64),
  source: z.string().max(300),
});

// Very small in-memory throttle per IP (best effort; resets on redeploy).
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const list = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  recent.set(ip, list);
  return list.length > 5;
}

export async function submitLead(_prev: LeadFormState, formData: FormData): Promise<LeadFormState> {
  // Honeypot: real people never fill this hidden field.
  if (formData.get('website')) return { ok: true, message: 'Mensagem enviada! Em breve entraremos em contato.' };

  const values = {
    name: String(formData.get('name') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    email: String(formData.get('email') ?? ''),
    message: String(formData.get('message') ?? ''),
  };
  const parsed = leadSchema.safeParse({
    name: formData.get('name') ?? '',
    phone: formData.get('phone') ?? '',
    email: formData.get('email') ?? '',
    message: formData.get('message') ?? '',
    propertyId: formData.get('propertyId') ?? '',
    source: formData.get('source') ?? '',
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] = issue.message;
    return { ok: false, message: 'Confira os campos destacados.', errors, values };
  }

  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (tooMany(ip)) return { ok: false, message: 'Muitas mensagens em pouco tempo. Tente novamente mais tarde ou chame no WhatsApp.', values };

  const tenantId = h.get('x-tenant-id');
  if (!tenantId) return { ok: false, message: 'Não foi possível enviar agora. Por favor, chame no WhatsApp.', values };

  const d = parsed.data;
  try {
    // Only link the lead to a property of this same tenant.
    let propertyId: string | null = null;
    if (d.propertyId) {
      const [own] = await db
        .select({ id: properties.id })
        .from(properties)
        .where(and(eq(properties.id, d.propertyId), eq(properties.tenantId, tenantId)));
      propertyId = own?.id ?? null;
    }
    await db.insert(leads).values({
      tenantId,
      name: d.name,
      phone: d.phone,
      email: d.email || null,
      message: d.message || null,
      propertyId,
      source: d.source || null,
    });
  } catch (err) {
    console.error('Failed to save lead', err);
    return { ok: false, message: 'Não foi possível enviar agora. Por favor, chame no WhatsApp.', values };
  }
  return { ok: true, message: 'Mensagem enviada! Em breve entraremos em contato.' };
}
