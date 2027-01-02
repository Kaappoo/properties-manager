import SiteLink from '@/components/site/SiteLink';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { InstagramIcon, FacebookIcon } from './SocialIcons';
import { formatPhone, whatsappLink, type SiteSettings } from '@/lib/site/settings';
import { isPartnerView } from '@/lib/site/url';
import Logo from './Logo';
import WhatsAppIcon from './WhatsAppIcon';
import { navLinks } from './SiteHeader';

type City = { slug: string; name: string };

export default async function SiteFooter({ settings, cities }: { settings: SiteSettings; cities: City[] }) {
  const { company, whatsapp } = settings;
  const partner = await isPartnerView();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-card text-card-foreground mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-1 space-y-4">
          <Logo company={company} />
          {company.description && <p className="text-sm text-muted-foreground leading-relaxed">{company.description}</p>}
          <div className="flex gap-3">
            {company.instagram && (
              <a href={company.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="p-3 rounded-full border border-border hover:text-primary hover:border-primary">
                <InstagramIcon />
              </a>
            )}
            {company.facebook && (
              <a href={company.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="p-3 rounded-full border border-border hover:text-primary hover:border-primary">
                <FacebookIcon />
              </a>
            )}
          </div>
        </div>

        <div>
          <p className="font-heading font-semibold mb-4">Navegação</p>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {navLinks(settings.navigation).map((l) => (
              <li key={l.href}>
                <SiteLink href={l.href} className="inline-flex items-center min-h-10 hover:text-foreground">
                  {l.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          {cities.length > 0 && (
            <>
              <p className="font-heading font-semibold mb-4">Imóveis por cidade</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {cities.slice(0, 8).map((c) => (
                  <li key={c.slug}>
                    <SiteLink href={`/imoveis/${c.slug}`} className="inline-flex items-center min-h-10 hover:text-foreground">
                      Imóveis em {c.name}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {!partner && (
          <div>
            <p className="font-heading font-semibold mb-4">Atendimento</p>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {whatsapp.contacts.map((c) => (
                <li key={c.id}>
                  <a href={whatsappLink(c.phone, whatsapp.defaultMessage)} target="_blank" rel="noopener noreferrer" data-wa-contact={c.name} className="flex items-center gap-2 py-1 hover:text-foreground">
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                    {c.name}: {formatPhone(c.phone)}
                  </a>
                </li>
              ))}
              {company.phone && (
                <li>
                  <a href={`tel:${company.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-2 py-1 hover:text-foreground">
                    <Phone className="w-4 h-4" /> {company.phone}
                  </a>
                </li>
              )}
              {company.email && (
                <li>
                  <a href={`mailto:${company.email}`} className="flex items-center gap-2 hover:text-foreground">
                    <Mail className="w-4 h-4" /> {company.email}
                  </a>
                </li>
              )}
              {company.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                  {company.mapsUrl ? (
                    <a href={company.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                      {company.address}
                      {company.city ? ` - ${company.city}` : ''}
                      {company.state ? `/${company.state}` : ''}
                    </a>
                  ) : (
                    <span>
                      {company.address}
                      {company.city ? ` - ${company.city}` : ''}
                      {company.state ? `/${company.state}` : ''}
                    </span>
                  )}
                </li>
              )}
              {company.businessHours && (
                <li className="flex items-start gap-2">
                  <Clock className="w-4 h-4 mt-0.5 shrink-0" /> {company.businessHours}
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
      <div className="border-t border-border">
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-muted-foreground ${
            settings.whatsapp.floatingButton && whatsapp.contacts.length > 0 ? 'pb-24 sm:pb-5' : ''
          }`}
        >
          <p>
            © {year} {company.name}
            {company.creci ? ` · CRECI ${company.creci}` : ''}. Todos os direitos reservados.
          </p>
          {!partner && (
            <SiteLink href="/admin" className="inline-flex items-center min-h-10 self-start hover:text-foreground" rel="nofollow">
              Área do corretor
            </SiteLink>
          )}
        </div>
      </div>
    </footer>
  );
}

