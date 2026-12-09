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
  Novo: 'bg-primary/20 text-primary border-primary/30',
  'Em atendimento': 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Finalizado: 'bg-white/5 text-white/50 border-white/10',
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
    <div className="p-6 md:p-8 pb-20 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Inbox className="w-7 h-7 text-primary" /> Contatos do Site
        </h1>
        <p className="text-white/50 text-sm mt-1">Mensagens enviadas pelo formulário do site. Responda direto pelo WhatsApp.</p>
      </div>

      {isLoading ? (
        <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mt-20" />
      ) : leads.length === 0 ? (
        <Card className="border-white/5 bg-white/[0.02] p-12 text-center text-white/40">Nenhum contato recebido ainda.</Card>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <Card key={lead.id} className="border-white/5 bg-white/[0.02] p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-white">{lead.name}</p>
                    <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${statusColor[lead.status]}`}>
                      {lead.status}
                    </span>
                  </div>
                  <p className="text-xs text-white/40">
                    {new Date(lead.createdAt).toLocaleString('pt-BR')} · {lead.phone}
                    {lead.email ? ` · ${lead.email}` : ''}
                  </p>
                  {lead.propertyId && (
                    <p className="text-xs">
                      Imóvel:{' '}
                      <Link href={`/admin/property/${lead.propertyId}`} className="text-primary hover:underline">
                        {lead.propertyTitle ?? 'ver imóvel'}
                      </Link>
                    </p>
                  )}
                  {lead.message && <p className="text-sm text-white/70 whitespace-pre-line pt-2">{lead.message}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={whatsappLink(toWhatsapp(lead.phone), `Olá ${lead.name.split(' ')[0]}! Recebemos sua mensagem pelo site.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-3 h-8 text-sm hover:bg-emerald-500/25"
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                  {lead.email && (
                    <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-3 h-8 text-sm text-white/80 hover:bg-white/10">
                      <Mail className="w-4 h-4" /> E-mail
                    </a>
                  )}
                  <Select value={lead.status} onValueChange={(v) => setStatus.mutate({ id: lead.id, status: v as LeadStatus })}>
                    <SelectTrigger className="h-8 w-[150px] text-xs">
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
                    aria-label="Excluir contato"
                    onClick={() => {
                      if (confirm('Excluir este contato?')) remove.mutate({ id: lead.id });
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
