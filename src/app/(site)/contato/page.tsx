import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/site/data';
import { ContactSection } from '@/components/site/HomeSections';
import Breadcrumbs from '@/components/site/Breadcrumbs';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  return {
    title: 'Contato',
    description: `Fale com a ${s.company.name} pelo WhatsApp, telefone ou e-mail.${s.company.businessHours ? ` Atendimento: ${s.company.businessHours}.` : ''}`.slice(0, 160),
    alternates: { canonical: '/contato' },
  };
}

export default async function ContatoPage() {
  const settings = await getSiteSettings();
  const contact = settings.sections.find((x) => x.type === 'contact')!;
  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <Breadcrumbs items={[{ name: 'Início', href: '/' }, { name: 'Contato', href: '/contato' }]} />
      </div>
      <ContactSection section={{ title: contact.title || 'Fale conosco', subtitle: contact.subtitle }} settings={settings} />
    </>
  );
}
