import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { formatPhone, whatsappLink, type SiteSettings } from '@/lib/site/settings';
import WhatsAppIcon from './WhatsAppIcon';

/** One big tappable row per WhatsApp contact, plus the other channels. */
export default function ContactList({ settings }: { settings: SiteSettings }) {
  const { company, whatsapp } = settings;
  return (
    <div className="space-y-3">
      {whatsapp.contacts.map((c) => (
        <a
          key={c.id}
          href={whatsappLink(c.phone, whatsapp.defaultMessage)}
          target="_blank"
          rel="noopener noreferrer"
          data-wa-contact={c.name}
          className="flex items-center gap-4 rounded-[var(--radius)] border border-border bg-card p-4 hover:border-[#25D366] transition-colors"
        >
          <span className="h-12 w-12 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
            <WhatsAppIcon className="w-6 h-6" />
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">{c.name}</span>
            <span className="block text-sm text-muted-foreground">
              {c.role ? `${c.role} · ` : ''}
              {formatPhone(c.phone)}
            </span>
          </span>
        </a>
      ))}
      <ul className="space-y-3 pt-2 text-sm text-muted-foreground">
        {company.phone && (
          <li>
            <a href={`tel:${company.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-3 py-1 hover:text-foreground">
              <Phone className="w-4 h-4 text-primary" /> {company.phone}
            </a>
          </li>
        )}
        {company.email && (
          <li>
            <a href={`mailto:${company.email}`} className="flex items-center gap-3 py-1 hover:text-foreground">
              <Mail className="w-4 h-4 text-primary" /> {company.email}
            </a>
          </li>
        )}
        {company.address && (
          <li className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-primary mt-0.5" />
            <span>
              {company.address}
              {company.city ? ` - ${company.city}` : ''}
              {company.state ? `/${company.state}` : ''}
              {company.mapsUrl && (
                <>
                  {' · '}
                  <a href={company.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    Ver no mapa
                  </a>
                </>
              )}
            </span>
          </li>
        )}
        {company.businessHours && (
          <li className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-primary" /> {company.businessHours}
          </li>
        )}
      </ul>
    </div>
  );
}
