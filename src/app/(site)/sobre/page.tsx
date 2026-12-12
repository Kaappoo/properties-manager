import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/site/data';
import { About, ContactSection } from '@/components/site/HomeSections';
import Breadcrumbs from '@/components/site/Breadcrumbs';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  const about = s.sections.find((x) => x.type === 'about');
  return {
    title: `Sobre a ${s.company.name}`,
    description: (about?.text || s.company.description).slice(0, 160),
    alternates: { canonical: '/sobre' },
  };
}

export default async function SobrePage() {
  const settings = await getSiteSettings();
  const about = settings.sections.find((x) => x.type === 'about')!;
  const contact = settings.sections.find((x) => x.type === 'contact')!;
  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <Breadcrumbs items={[{ name: 'Início', href: '/' }, { name: 'Sobre', href: '/sobre' }]} />
      </div>
      <About section={{ ...about, title: about.title || `Sobre a ${settings.company.name}` }} settings={settings} />
      <ContactSection section={contact} settings={settings} />
    </>
  );
}
