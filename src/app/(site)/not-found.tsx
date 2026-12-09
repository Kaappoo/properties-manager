import Link from 'next/link';

export default function SiteNotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="text-6xl font-heading font-bold text-primary">404</p>
      <h1 className="mt-4 font-heading text-2xl font-semibold">Página não encontrada</h1>
      <p className="mt-2 text-muted-foreground">O imóvel ou página que você procura não está mais disponível.</p>
      <Link href="/imoveis" className="mt-8 inline-flex items-center h-12 px-6 rounded-[var(--radius)] bg-primary text-primary-foreground font-semibold">
        Ver imóveis disponíveis
      </Link>
    </div>
  );
}
