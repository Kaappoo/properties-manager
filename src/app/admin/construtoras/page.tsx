'use client';

import { useMemo, useState } from 'react';
import { trpc } from '@/lib/trpc/client';
import { 
  Building, 
  Plus, 
  Globe, 
  Trash2, 
  ExternalLink, 
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import Image from 'next/image';

export default function ConstrutorasPage() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    website: '',
    logo: '',
    description: ''
  });

  const { data: companies = [], isLoading, refetch } = trpc.company.list.useQuery();
  const createCompany = trpc.company.create.useMutation({
    onSuccess: () => {
      setOpen(false);
      setFormData({ name: '', website: '', logo: '', description: '' });
      refetch();
    }
  });

  const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);
  const deleteCompany = trpc.company.delete.useMutation({
    onSuccess: () => {
      setToDelete(null);
      refetch();
    },
  });

  // Active (not sold, not deactivated) properties per construtora.
  const { data: properties } = trpc.property.list.useQuery();
  const { activeByCompany, totalByCompany } = useMemo(() => {
    const active = new Map<string, number>();
    const total = new Map<string, number>();
    for (const p of properties ?? []) {
      if (!p.companyName) continue;
      total.set(p.companyName, (total.get(p.companyName) ?? 0) + 1);
      if (p.soldAt || p.deactivatedAt) continue;
      active.set(p.companyName, (active.get(p.companyName) ?? 0) + 1);
    }
    return { activeByCompany: active, totalByCompany: total };
  }, [properties]);
  const linkedToDelete = toDelete ? totalByCompany.get(toDelete.name) ?? 0 : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCompany.mutate(formData);
  };

  return (
    <div className="px-4 py-6 md:p-8 pb-20 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1 md:mb-2 tracking-tight">Construtoras parceiras</h1>
          <p className="text-foreground/70 text-sm">Gerencie as empresas responsáveis pelos empreendimentos.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="w-full sm:w-auto" />}>
            <Plus className="w-5 h-5" aria-hidden="true" />
            Nova construtora
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px] bg-neutral-900 border-border">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Cadastrar construtora</DialogTitle>
                <DialogDescription>
                  Adicione uma nova parceira ao sistema.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome da Empresa</Label>
                  <Input 
                    id="name"
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="Ex: Cyrela, Mitre, etc."
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="website">Website (URL)</Label>
                    <Input 
                      id="website"
                      value={formData.website}
                      onChange={e => setFormData({...formData, website: e.target.value})}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="logo">Logo (URL)</Label>
                    <Input 
                      id="logo"
                      value={formData.logo}
                      onChange={e => setFormData({...formData, logo: e.target.value})}
                      placeholder="https://..."
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Descrição Curta</Label>
                  <Textarea 
                    id="description"
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    rows={3}
                    placeholder="Fale um pouco sobre a construtora..."
                    className="resize-none"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createCompany.isPending} className="w-full">
                  {createCompany.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Salvar Construtora'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Grid of Companies */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-20 flex justify-center">
            <Loader2 className="w-10 h-10 text-primary-ink animate-spin" />
          </div>
        ) : companies.length > 0 ? (
          companies.map((company) => (
            <Card key={company.id} className="bg-foreground/[0.02] border-border hover:bg-foreground/[0.04] transition-colors relative">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div className="w-16 h-16 rounded-2xl bg-foreground/5 border border-border flex items-center justify-center overflow-hidden">
                  {company.logo ? (
                    <Image src={company.logo} alt={company.name} width={64} height={64} className="w-full h-full object-contain p-2" />
                  ) : (
                    <Building className="w-8 h-8 text-foreground/40" aria-hidden="true" />
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Excluir construtora ${company.name}`}
                  title="Excluir construtora"
                  className="-mr-2 -mt-2 text-foreground/60 hover:bg-red-500/10 hover:text-red-800 dark:hover:text-red-400"
                  onClick={() => setToDelete({ id: company.id, name: company.name })}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-1">
                <h3 className="text-xl font-bold text-foreground tracking-tight">{company.name}</h3>
                {company.website && (
                  <a 
                    href={company.website} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary-ink text-xs font-medium flex items-center gap-1 hover:underline pb-2"
                  >
                    <Globe className="w-3 h-3" aria-hidden="true" />
                    Site da construtora
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
                <p className="text-sm text-foreground/70 line-clamp-2 min-h-[2.5rem]">
                  {company.description || 'Nenhuma descrição fornecida.'}
                </p>
              </CardContent>
              <CardFooter className="pt-4 border-t border-border flex items-center justify-between">
                <span className="text-xs text-foreground/70 font-semibold">Imóveis ativos</span>
                <span className="text-sm font-bold text-foreground tabular-nums">
                  {properties ? activeByCompany.get(company.name) ?? 0 : '…'}
                </span>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-foreground/[0.02] border border-dashed border-border rounded-3xl">
            <Building className="w-12 h-12 text-foreground/30 mx-auto mb-4" aria-hidden="true" />
            <p className="text-foreground/70 font-medium">Nenhuma construtora cadastrada ainda.</p>
          </div>
        )}
      </div>

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent className="bg-card border border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="text-red-800 dark:text-red-400">Excluir construtora?</DialogTitle>
            <DialogDescription className="text-foreground/70">
              {linkedToDelete > 0
                ? `“${toDelete?.name}” tem ${linkedToDelete} ${linkedToDelete === 1 ? 'imóvel cadastrado' : 'imóveis cadastrados'}. Troque a construtora desses imóveis antes de excluir.`
                : `“${toDelete?.name}” será removida. Esta ação não pode ser desfeita.`}
            </DialogDescription>
          </DialogHeader>
          {deleteCompany.error && (
            <p role="alert" className="text-sm text-red-800 dark:text-red-300">
              Não foi possível excluir. Tente de novo.
            </p>
          )}
          <DialogFooter className="mt-4">
            <DialogClose render={<Button variant="outline" className="border-border bg-transparent text-foreground hover:bg-foreground/5" />}>
              Cancelar
            </DialogClose>
            <Button
              onClick={() => toDelete && deleteCompany.mutate({ id: toDelete.id })}
              disabled={deleteCompany.isPending || linkedToDelete > 0}
              className="bg-red-500 hover:bg-red-600 text-foreground"
            >
              {deleteCompany.isPending ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : null}
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
