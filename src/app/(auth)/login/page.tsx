'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useTenant } from '@/lib/tenant-context';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const tenant = useTenant();
  const brandName = tenant?.name || 'Painel';
  const brandLogo = tenant?.logoShort || brandName.charAt(0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(
          result.code === 'rate_limited'
            ? 'Muitas tentativas de login. Aguarde 15 minutos e tente novamente.'
            : 'Credenciais inválidas. Tente novamente.'
        );
        setLoading(false);
      } else {
        const from = searchParams.get('from');
        router.push(from && from.startsWith('/admin') ? from : '/admin');
        router.refresh();
      }
    } catch {
      setError('Ocorreu um erro inesperado.');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh flex items-center justify-center bg-background px-4 py-8 sm:p-6">
      <div className="w-full max-w-md">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl font-bold font-heading text-foreground">
              {tenant?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- the agency's logo, any host
                <img src={tenant.logoUrl} alt={brandName} className="h-10 w-auto max-w-[14rem] object-contain" />
              ) : (
                <>
                  <span
                    aria-hidden="true"
                    className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-[var(--radius)] bg-primary px-1.5 text-sm font-bold text-primary-foreground"
                  >
                    {brandLogo}
                  </span>
                  <span>{brandName}</span>
                </>
              )}
            </CardTitle>
            <CardDescription className="text-foreground/70">Entre para acessar o painel de imóveis.</CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <div role="alert" className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-800 dark:text-red-300 text-sm flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/60 z-10 pointer-events-none" aria-hidden="true" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    placeholder={`corretor@${brandName.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')}.com.br`}
                    className="pl-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/60 z-10 pointer-events-none" aria-hidden="true" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className="pl-12"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                size="lg"
                className="w-full group/btn"
              >
                {loading ? 'Entrando…' : (
                  <>
                    Entrar
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-8 text-center text-sm text-foreground/70">
              Ainda não tem acesso? Peça a um administrador da sua imobiliária.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
