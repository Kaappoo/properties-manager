import Link from 'next/link';
import { SearchX } from 'lucide-react';

export default function SiteNotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 md:py-28 text-center">
      <SearchX className="w-12 h-12 mx-auto text-primary" aria-hidden="true" />
      <h1 className="mt-6 font-heading text-3xl font-bold tracking-tight">Página não encontrada</h1>
      <p className="mt-3 text-muted-foreground">
        O imóvel ou a página que você procura não está mais disponível. Talvez ele já tenha sido vendido ou alugado.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
        <Link href="/imoveis" className="inline-flex items-center justify-center h-12 px-6 rounded-[var(--radius)] bg-primary text-primary-foreground font-semibold hover:bg-primary-strong transition-colors">
          Ver imóveis disponíveis
        </Link>
        <Link href="/contato" className="inline-flex items-center justify-center h-12 px-6 rounded-[var(--radius)] border border-border font-semibold hover:bg-muted transition-colors">
          Falar com a gente
        </Link>
      </div>
    </div>
  );
}
