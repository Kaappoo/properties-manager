'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BuildingIcon, ArrowLeft, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Card, CardContent } from '@/components/ui/card';
import PropertyForm from '@/components/admin/PropertyForm';

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const utils = trpc.useUtils();
  const { data: property, isLoading } = trpc.property.getById.useQuery({ id });

  const updateProperty = trpc.property.update.useMutation({
    onSuccess: () => {
      setSuccess(true);
      utils.property.getById.invalidate({ id });
      utils.property.list.invalidate();
      setTimeout(() => {
        router.push(`/admin/property/${id}`);
        router.refresh();
      }, 2000);
    },
    onError: (err) => alert('Erro ao atualizar imóvel: ' + err.message),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <h1 className="text-2xl font-bold">Imóvel não encontrado</h1>
        <Link href="/admin" className="text-primary hover:underline">
          Voltar para o início
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-24 pb-32 relative">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto px-6 max-w-4xl">
        <div className="mb-12">
          <Link href={`/admin/property/${id}`} className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-6 text-sm">
            <ArrowLeft className="w-4 h-4" />
            Voltar para detalhes
          </Link>
          <div className="text-center">
            <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <BuildingIcon className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold mb-4">Editar Imóvel</h1>
            <p className="text-lg text-white/50">Atualize as informações do imóvel no catálogo.</p>
          </div>
        </div>

        {success ? (
          <Card className="border-emerald-500/30 bg-black/40 backdrop-blur-xl">
            <CardContent className="p-12 text-center">
              <h2 className="text-2xl font-semibold text-emerald-400 mb-2">Imóvel Atualizado com Sucesso!</h2>
              <p className="text-white/60">Você está sendo redirecionado...</p>
            </CardContent>
          </Card>
        ) : (
          <PropertyForm
            initial={property}
            submitLabel="Salvar Alterações"
            isPending={updateProperty.isPending}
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
        )}
      </div>
    </div>
  );
}
