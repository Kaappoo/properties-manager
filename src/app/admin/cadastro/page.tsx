'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BuildingIcon } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Card, CardContent } from '@/components/ui/card';
import PropertyForm from '@/components/admin/PropertyForm';

export default function CadastroPage() {
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const createProperty = trpc.property.create.useMutation({
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => {
        router.push('/admin');
        router.refresh();
      }, 2000);
    },
    onError: (err) => alert('Erro ao cadastrar imóvel: ' + err.message),
  });

  return (
    <div className="min-h-screen py-24 pb-32 relative">
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto px-6 max-w-4xl">
        <div className="mb-12 text-center">
          <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <BuildingIcon className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Adicionar Novo Imóvel</h1>
          <p className="text-lg text-white/50">
            Cadastre um novo produto no catálogo. As informações estarão disponíveis para todos os corretores.
          </p>
        </div>

        {success ? (
          <Card className="border-emerald-500/30 bg-black/40 backdrop-blur-xl">
            <CardContent className="p-12 text-center">
              <h2 className="text-2xl font-semibold text-emerald-400 mb-2">Imóvel Cadastrado com Sucesso!</h2>
              <p className="text-white/60">Você está sendo redirecionado para o catálogo...</p>
            </CardContent>
          </Card>
        ) : (
          <PropertyForm
            submitLabel="Publicar Imóvel"
            isPending={createProperty.isPending}
            onSubmit={(values) => createProperty.mutate(values)}
          />
        )}
      </div>
    </div>
  );
}
