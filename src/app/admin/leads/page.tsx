'use client';

import Link from 'next/link';
import { Inbox, Loader2, MessageCircle, Mail, Trash2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { LEAD_STATUSES, type LeadStatus } from '@/lib/site/constants';
import { whatsappLink } from '@/lib/site/settings';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const statusColor: Record<LeadStatus, string> = {
  Novo: 'bg-primary/15 text-primary-ink border-primary/30',
  'Em atendimento': 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30',
  Finalizado: 'bg-foreground/5 text-foreground/70 border-foreground/15',
};

/** Brazilian numbers typed without country code get 55 in front. */
function toWhatsapp(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits.length <= 11 ? `55${digits}` : digits;
}

export default function LeadsPage() {
  const utils = trpc.useUtils();
  const { data: leads = [], isLoading } = trpc.lead.list.useQuery();
  const setStatus = trpc.lead.setStatus.useMutation({ onSuccess: () => utils.lead.list.invalidate() });
  const remove = trpc.lead.delete.useMutation({ onSuccess: () => utils.lead.list.invalidate() });

  return (
    <div className="px-4 py-6 md:p-8 pb-20 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
          <Inbox className="w-7 h-7 text-primary-ink" aria-hidden="true" /> Contatos do site
        </h1>
        <p className="text-foreground/70 text-sm mt-1">Mensagens enviadas pelo formulário do site. Responda direto pelo WhatsApp.</p>
      </div>

      {isLoading ? (
        <Loader2 className="w-8 h-8 text-primary-ink animate-spin mx-auto mt-20" />
      ) : leads.length === 0 ? (
        <Card className="border-border bg-foreground/[0.02] p-12 text-center text-foreground/70">Nenhum contato recebido ainda.</Card>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <Card key={lead.id} className="border-border bg-foreground/[0.02] p-4 md:p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-foreground">{lead.name}</p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${statusColor[lead.status]}`}>
                      {lead.status}
                    </span>
                  </div>
                  <p className="text-xs text-foreground/70 break-words">
                    {new Date(lead.createdAt).toLocaleString('pt-BR')} · {lead.phone}
                    {lead.email ? ` · ${lead.email}` : ''}
                  </p>
                  {lead.propertyId && (
                    <p className="text-xs">
                      Imóvel:{' '}
                      <Link href={`/admin/property/${lead.propertyId}`} className="text-primary-ink hover:underline">
                        {lead.propertyTitle ?? 'ver imóvel'}
                      </Link>
                    </p>
                  )}
                  {lead.message && <p className="text-sm text-foreground/70 whitespace-pre-line pt-2">{lead.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center shrink-0">
                  <a
                    href={whatsappLink(toWhatsapp(lead.phone), `Olá ${lead.name.split(' ')[0]}! Recebemos sua mensagem pelo site.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${lead.email ? '' : 'col-span-2 '}inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 px-3 h-11 md:h-9 text-sm hover:bg-emerald-500/25`}
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp
                  </a>
                  {lead.email && (
                    <a href={`mailto:${lead.email}`} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-foreground/5 border border-border px-3 h-11 md:h-9 text-sm text-foreground/80 hover:bg-foreground/10">
                      <Mail className="w-4 h-4" aria-hidden="true" /> E-mail
                    </a>
                  )}
                  <div className="col-span-2 flex items-center gap-2 sm:contents">
                  <Select value={lead.status} onValueChange={(v) => setStatus.mutate({ id: lead.id, status: v as LeadStatus })}>
                    <SelectTrigger aria-label={`Situação do contato de ${lead.name}`} className="flex-1 sm:flex-none sm:w-[160px] text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LEAD_STATUSES.map((st) => (
                        <SelectItem key={st} value={st}>
                          {st}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Excluir contato de ${lead.name}`}
                    onClick={() => {
                      if (confirm('Excluir este contato?')) remove.mutate({ id: lead.id });
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-800 dark:text-red-400" aria-hidden="true" />
                  </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
