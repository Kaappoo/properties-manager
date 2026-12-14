'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import PropertyForm from '@/components/admin/PropertyForm';

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: property, isLoading } = trpc.property.getById.useQuery({ id });

  const updateProperty = trpc.property.update.useMutation({
    onSuccess: () => {
      utils.property.getById.invalidate({ id });
      utils.property.list.invalidate();
      router.push(`/admin/property/${id}`);
      router.refresh();
    },
    onError: (err) => console.error('Erro ao atualizar imóvel:', err),
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary-ink animate-spin" aria-label="Carregando imóvel" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center flex-col gap-4 px-4 text-center">
        <h1 className="text-2xl font-bold">Imóvel não encontrado</h1>
        <Link href="/admin" className="text-primary-ink hover:underline">
          Voltar para imóveis
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 md:px-8 md:py-10 pb-24 max-w-4xl mx-auto">
      <div className="mb-6 md:mb-8">
        <Link
          href={`/admin/property/${id}`}
          className="inline-flex h-11 md:h-auto items-center gap-2 text-foreground/70 hover:text-foreground transition-colors mb-2 md:mb-4 text-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar para o imóvel
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Editar imóvel</h1>
        <p className="text-sm md:text-base text-foreground/70 mt-1 truncate">{property.title}</p>
      </div>

      <PropertyForm
        initial={property}
        submitLabel="Salvar alterações"
        isPending={updateProperty.isPending || updateProperty.isSuccess}
        error={updateProperty.error ? 'Não foi possível salvar as alterações. Confira os campos e tente de novo.' : null}
        onSubmit={(values) =>
          updateProperty.mutate({
            id,
            // Explicit nulls so clearing an optional field actually clears it.
            data: {
              ...values,
              floor: values.floor ?? null,
              condoFee: values.condoFee ?? null,
              city: values.city ?? null,
              neighborhood: values.neighborhood ?? null,
              companyId: values.companyId ?? null,
            },
          })
        }
      />
    </div>
  );
}
