import type { SiteSettings } from './settings';

/**
 * Partner view: the same public catalogue without the company's contacts, for
 * partner realtors to forward to their own clients. Turned on by `?parceiro=1`;
 * the proxy turns the parameter into a request header (layouts cannot read the
 * query string) and every link on the page carries the parameter forward.
 */
export const PARTNER_PARAM = 'parceiro';
export const PARTNER_HEADER = 'x-partner-view';
export const PARTNER_CATALOG_PATH = `/imoveis?${PARTNER_PARAM}=1`;

/** Pages that only present the company or its contacts: partner links go to the catalogue instead. */
export const PARTNER_HIDDEN_PATHS = ['/', '/sobre', '/contato'];

/** Any value counts, so a mangled link never brings the contacts back. */
export function isPartnerRequest(params: URLSearchParams) {
  return params.has(PARTNER_PARAM);
}

/** Adds the partner parameter to an internal path, keeping its query string and hash. */
export function withPartnerParam(path: string) {
  const [beforeHash, hash] = path.split('#', 2);
  const [pathname, query] = beforeHash.split('?', 2);
  const params = new URLSearchParams(query);
  params.set(PARTNER_PARAM, '1');
  return `${pathname}?${params}${hash ? `#${hash}` : ''}`;
}

/** Removes every registered contact, so it never reaches the page, its metadata or the data sent to the browser. */
export function withoutContacts(s: SiteSettings): SiteSettings {
  return {
    ...s,
    company: {
      ...s.company,
      email: '',
      phone: '',
      address: '',
      mapsUrl: '',
      businessHours: '',
      instagram: '',
      facebook: '',
    },
    navigation: { ...s.navigation, showAbout: false, showContact: false },
    whatsapp: { contacts: [], floatingButton: false, defaultMessage: '', propertyMessage: '' },
  };
}
