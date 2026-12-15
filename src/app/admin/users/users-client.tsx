'use client';

import { useState } from 'react';
import { trpc } from '@/lib/trpc/client';
import { Plus, Edit, Shield, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function UsersClient() {
  const { data: users = [], isLoading, refetch } = trpc.user.list.useQuery();
  const createMutation = trpc.user.create.useMutation({
    onSuccess: () => {
      setIsOpen(false);
      resetForm();
      refetch();
    }
  });
  const updateMutation = trpc.user.update.useMutation({
    onSuccess: () => {
      setIsOpen(false);
      resetForm();
      refetch();
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    isAdminn: false
  });

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '', isAdminn: false });
    setEditingUserId(null);
  };

  const handleEdit = (user: { id: string; name: string | null; email: string; isAdminn: boolean | null }) => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      password: '',
      isAdminn: user.isAdminn || false
    });
    setEditingUserId(user.id);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUserId) {
      updateMutation.mutate({
        id: editingUserId,
        ...formData
      });
    } else {
      createMutation.mutate({
        ...formData,
        name: formData.name,
        email: formData.email,
        password: formData.password || '123456',
        isAdminn: formData.isAdminn
      });
    }
  };

  return (
    <div className="px-4 py-6 md:p-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 md:mb-10">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1 md:mb-2 tracking-tight">Usuários</h1>
          <p className="text-foreground/70 text-sm">Administre os usuários e suas permissões no sistema.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger render={<Button className="w-full md:w-auto"><Plus className="w-5 h-5" aria-hidden="true" /> Novo usuário</Button>} />
          <DialogContent className="sm:max-w-[425px] bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-foreground">{editingUserId ? 'Editar usuário' : 'Novo usuário'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label htmlFor="user-name" className="text-sm font-medium text-foreground/80">Nome</label>
                <Input
                  id="user-name"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="bg-foreground/5 border-border text-foreground"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="user-email" className="text-sm font-medium text-foreground/80">E-mail</label>
                <Input
                  id="user-email"
                  autoComplete="off"
                  required
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="bg-foreground/5 border-border text-foreground"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="user-password" className="text-sm font-medium text-foreground/80">Senha {editingUserId && '(deixe em branco para manter)'}</label>
                <Input
                  id="user-password"
                  autoComplete="new-password"
                  type="password"
                  required={!editingUserId}
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  className="bg-foreground/5 border-border text-foreground"
                />
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="isAdminn"
                  checked={formData.isAdminn}
                  onChange={e => setFormData({ ...formData, isAdminn: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-600 bg-gray-700 accent-primary"
                />
                <label htmlFor="isAdminn" className="min-h-11 md:min-h-0 text-sm font-medium text-foreground/80 flex items-center">
                  <Shield className="w-4 h-4 mr-1" /> Permissão de Administrador
                </label>
              </div>
              {(createMutation.error || updateMutation.error) && (
                <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-800 dark:text-red-300">
                  Não foi possível salvar o usuário. {(createMutation.error ?? updateMutation.error)?.message}
                </p>
              )}
              <div className="pt-4 flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancelar</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Salvar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border bg-foreground/[0.02] overflow-hidden">
        <Table>
          <TableHeader className="bg-foreground/[0.01]">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead>Nome</TableHead>
              <TableHead className="hidden md:table-cell">E-mail</TableHead>
              <TableHead>Acesso</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-40 text-center">
                  <Loader2 className="w-8 h-8 text-primary-ink animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            ) : users.length > 0 ? (
              users.map((user) => (
                <TableRow key={user.id} className="border-border hover:bg-foreground/[0.02] group transition-colors">
                  <TableCell className="font-medium text-foreground">
                    {user.name || '---'}
                    <div className="md:hidden text-xs text-foreground/70 font-normal mt-0.5 break-all">{user.email}</div>
                  </TableCell>
                  <TableCell className="text-foreground/70 hidden md:table-cell">{user.email}</TableCell>
                  <TableCell>
                    {user.isAdminn ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-400/10 px-2 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-400 ring-1 ring-inset ring-emerald-400/20">
                        Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-foreground/10 px-2 py-1 text-xs font-medium text-foreground/70 ring-1 ring-inset ring-foreground/20">
                        Corretor
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" aria-label={`Editar usuário ${user.name || user.email}`} onClick={() => handleEdit(user)}>
                      <Edit className="w-4 h-4 text-foreground/70 hover:text-foreground" aria-hidden="true" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-40 text-center text-foreground/70">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
