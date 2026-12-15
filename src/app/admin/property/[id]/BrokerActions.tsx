'use client';

import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '@/lib/trpc/client';
import { Pencil, Trash2, Loader2, BadgeCheck, PowerOff, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button, buttonVariants } from '@/components/ui/button';

interface BrokerActionsProps {
  propertyId: string;
  isSold?: boolean;
  isDeactivated?: boolean;
  /** Rendered next to "Editar" (e.g. the share button). */
  secondary?: ReactNode;
  /** Rendered between the status actions and the delete action (e.g. property info). */
  children?: ReactNode;
}

const dialogCls = 'bg-card border border-border text-foreground';
const cancelBtn = <Button variant="outline" className="border-border bg-transparent text-foreground hover:bg-foreground/5" />;

export default function BrokerActions({ propertyId, isSold, isDeactivated, secondary, children }: BrokerActionsProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const [isSellOpen, setIsSellOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const deleteProperty = trpc.property.delete.useMutation({
    onSuccess: () => {
      utils.property.list.invalidate();
      router.push('/admin');
      router.refresh();
    },
    onError: (err) => {
      setIsDeleteOpen(false);
      setError(`Não foi possível excluir o imóvel. Tente de novo. (${err.message})`);
    },
  });

  const updateProperty = trpc.property.update.useMutation({
    onSuccess: (_data, vars) => {
      utils.property.list.invalidate();
      utils.property.getById.invalidate({ id: propertyId });
      setIsSellOpen(false);
      setIsDeactivateOpen(false);
      setError(null);
      setNotice(
        vars.data.soldAt
          ? 'Imóvel marcado como vendido. Ele saiu da lista de imóveis ativos.'
          : vars.data.deactivatedAt
            ? 'Imóvel desativado. Ele saiu da lista de imóveis ativos e do site.'
            : 'Imóvel reativado. Ele voltou para a lista de imóveis ativos e para o site.',
      );
      // Stay here: the server component re-renders with the new status chips.
      router.refresh();
    },
    onError: (err) => {
      setIsSellOpen(false);
      setIsDeactivateOpen(false);
      setError(`Não foi possível atualizar o imóvel. Tente de novo. (${err.message})`);
    },
  });

  const statusBtn =
    'flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

  return (
    <div className="space-y-6">
      {(notice || error) && (
        <div
          role={error ? 'alert' : 'status'}
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            error ? 'border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-300' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          {error ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
          <p>{error ?? notice}</p>
        </div>
      )}

      {/* Primary */}
      <div className="grid grid-cols-1 gap-3">
        <Link href={`/admin/cadastro/${propertyId}`} className={buttonVariants({ size: 'lg', className: 'w-full' })}>
          <Pencil className="w-4 h-4" aria-hidden="true" />
          Editar imóvel
        </Link>
        {secondary}
      </div>

      {/* Undo a sale or deactivation */}
      {(isSold || isDeactivated) && (
        <button
          type="button"
          onClick={() => updateProperty.mutate({ id: propertyId, data: { soldAt: null, deactivatedAt: null } })}
          disabled={updateProperty.isPending}
          className={`${statusBtn} w-full bg-foreground/5 hover:bg-foreground/10 text-foreground border-foreground/15 disabled:opacity-50`}
        >
          {updateProperty.isPending ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <RotateCcw className="w-4 h-4" aria-hidden="true" />}
          Reativar imóvel
        </button>
      )}

      {/* Status */}
      {!isSold && !isDeactivated && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {!isSold && (
            <button
              type="button"
              onClick={() => setIsSellOpen(true)}
              className={`${statusBtn} bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/25`}
            >
              <BadgeCheck className="w-4 h-4" aria-hidden="true" />
              Marcar como vendido
            </button>
          )}
          {!isDeactivated && (
            <button
              type="button"
              onClick={() => setIsDeactivateOpen(true)}
              className={`${statusBtn} bg-orange-500/10 hover:bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-500/25`}
            >
              <PowerOff className="w-4 h-4" aria-hidden="true" />
              Desativar imóvel
            </button>
          )}
        </div>
      )}

      {children}

      {/* Danger zone: low emphasis, last */}
      <div className="pt-4 border-t border-border">
        <button
          type="button"
          onClick={() => setIsDeleteOpen(true)}
          disabled={deleteProperty.isPending}
          className="inline-flex h-11 md:h-9 items-center gap-2 rounded-lg px-2 -mx-2 text-sm text-red-800 dark:text-red-300/90 hover:text-red-800 dark:hover:text-red-300 hover:bg-red-500/10 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
        >
          {deleteProperty.isPending ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Trash2 className="w-4 h-4" aria-hidden="true" />}
          Excluir imóvel
        </button>
      </div>

      <Dialog open={isSellOpen} onOpenChange={setIsSellOpen}>
        <DialogContent className={dialogCls}>
          <DialogHeader>
            <DialogTitle>Marcar imóvel como vendido?</DialogTitle>
            <DialogDescription className="text-foreground/70">
              O imóvel recebe a data de hoje como data de venda e sai da lista de imóveis ativos.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <DialogClose render={cancelBtn}>Cancelar</DialogClose>
            <Button
              onClick={() => updateProperty.mutate({ id: propertyId, data: { soldAt: new Date() } })}
              disabled={updateProperty.isPending}
              className="bg-emerald-500 hover:bg-emerald-600 text-black"
            >
              {updateProperty.isPending ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : null}
              Confirmar venda
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeactivateOpen} onOpenChange={setIsDeactivateOpen}>
        <DialogContent className={dialogCls}>
          <DialogHeader>
            <DialogTitle>Desativar imóvel?</DialogTitle>
            <DialogDescription className="text-foreground/70">
              O imóvel sai da lista de imóveis ativos e do site. Os dados continuam salvos.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <DialogClose render={cancelBtn}>Cancelar</DialogClose>
            <Button
              onClick={() => updateProperty.mutate({ id: propertyId, data: { deactivatedAt: new Date() } })}
              disabled={updateProperty.isPending}
              className="bg-orange-500 hover:bg-orange-600 text-black"
            >
              {updateProperty.isPending ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : null}
              Confirmar desativação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className={dialogCls}>
          <DialogHeader>
            <DialogTitle className="text-red-800 dark:text-red-400">Excluir imóvel?</DialogTitle>
            <DialogDescription className="text-foreground/70">
              Esta ação não pode ser desfeita: o imóvel e todos os dados dele são apagados. Se só quer tirar do ar, use
              “Desativar imóvel”.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <DialogClose render={cancelBtn}>Cancelar</DialogClose>
            <Button
              onClick={() => deleteProperty.mutate({ id: propertyId })}
              disabled={deleteProperty.isPending}
              className="bg-red-500 hover:bg-red-600 text-foreground"
            >
              {deleteProperty.isPending ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : null}
              Excluir definitivamente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
