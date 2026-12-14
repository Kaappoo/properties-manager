'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { buttonVariants } from '@/components/ui/button';
import PropertyForm from '@/components/admin/PropertyForm';

export default function CadastroPage() {
  const utils = trpc.useUtils();
  const [created, setCreated] = useState<{ id: string; title: string } | null>(null);
  // Remounts the form for "Cadastrar outro".
  const [formKey, setFormKey] = useState(0);
  const createProperty = trpc.property.create.useMutation({
    onError: (err) => console.error('Erro ao cadastrar imóvel:', err),
    onSuccess: (data) => {
      utils.property.list.invalidate();
      setCreated({ id: data.id, title: data.title });
      document.querySelector('main')?.scrollTo({ top: 0 });
    },
  });

  return (
    <div className="px-4 py-6 md:px-8 md:py-10 pb-24 max-w-4xl mx-auto">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Novo imóvel</h1>
        <p className="text-sm md:text-base text-foreground/70 mt-1">Cadastre o imóvel. Ele aparece no site quando estiver ativo.</p>
      </div>

      {created ? (
        <div role="status" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 md:p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-800 dark:text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-semibold text-emerald-800 dark:text-emerald-200">Imóvel publicado</h2>
              <p className="text-foreground/80 mt-1">“{created.title}” já está cadastrado.</p>
            </div>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <Link href={`/admin/property/${created.id}`} className={buttonVariants({ size: 'lg' })}>
              Ver imóvel
            </Link>
            <button
              type="button"
              onClick={() => {
                setCreated(null);
                createProperty.reset();
                setFormKey((k) => k + 1);
              }}
              className={buttonVariants({ variant: 'outline', size: 'lg', className: 'border-foreground/15 bg-transparent text-foreground hover:bg-foreground/5' })}
            >
              Cadastrar outro
            </button>
            <Link href="/admin" className={buttonVariants({ variant: 'ghost', size: 'lg', className: 'text-foreground/80' })}>
              Voltar para imóveis
            </Link>
          </div>
        </div>
      ) : (
        <PropertyForm
          key={formKey}
          submitLabel="Publicar imóvel"
          isPending={createProperty.isPending}
          error={createProperty.error ? 'Não foi possível cadastrar o imóvel. Confira os campos e tente de novo.' : null}
          onSubmit={(values) => createProperty.mutate(values)}
        />
      )}
    </div>
  );
}
