# Pacheco & Andrade: site + back-office

One Next.js app with two sides:

| Area | URL | Who |
| --- | --- | --- |
| **Public website** | `/`, `/imoveis`, `/imovel/...`, `/sobre`, `/contato` | Clients (open to everyone, indexed by Google) |
| **Back-office** | `/admin/...` (login at `/login`) | The company |

Old back-office links (`/cadastro`, `/property/:id`, `/construtoras`, `/users`) redirect to `/admin/...`.
Links already sent to clients (`/imovel/<id>`) keep working and redirect to the descriptive URL.

## Back-office: what the company can customize

**Configurar Site** (`/admin/site`), no code needed:

- **Empresa**: name, logo, CRECI, contacts, address, social links, Google Maps link.
- **Aparência**: 5 ready-made colour themes, optional main colour, heading font and corner style.
- **Página inicial**: turn sections on/off, reorder them, edit titles and texts (banner, featured,
  latest, neighbourhoods, about, testimonials, WhatsApp call-out, contact).
- **Exibição**: which details appear on property cards/pages (price, area, rooms, condo fee,
  builder, full address, sold listings) and which menu links show.
- **WhatsApp**: one or more contacts (the visitor picks who to talk to), pre-filled messages,
  floating button.
- **Google**: SEO title/description/keywords, share image, Search Console verification,
  Google Analytics 4 and Google Ads ids with conversion labels.

Each property also gets: photo gallery (first photo is the cover), property type, city and
neighbourhood (power the filters and the `/imoveis/<city>/<neighbourhood>` pages), **Destaque**
(featured on the home page) and **Mostrar no site**.

**Contatos do Site** (`/admin/leads`) lists messages sent through the website form, with a
one-tap WhatsApp reply.

## SEO & Google Ads

- Server-rendered pages with per-page titles, descriptions, canonical URLs and Open Graph images.
- Descriptive URLs: `/imovel/<id>/apartamento-3-quartos-venda-cambui-campinas`.
- Indexable landing pages per city/neighbourhood and per deal type (`/imoveis?tipo=Aluguel`),
  which are good targets for Ads campaigns. Narrow filters (price, rooms, sorting) are `noindex`.
- `sitemap.xml` (with images) and `robots.txt` are generated automatically.
- JSON-LD structured data: `RealEstateAgent`, `RealEstateListing` and `BreadcrumbList`.
- WhatsApp clicks fire the GA4 event `whatsapp_click`, and form submissions fire `generate_lead`.
  Both also fire Google Ads conversions when labels are configured.

## Setup

```bash
pnpm install
pnpm db:migrate   # applies drizzle/0001_website.sql (new tables/columns, non-destructive)
                  # if the database was created with `pnpm db:push`, run `pnpm db:push` instead
pnpm dev
```

Environment variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string |
| `AUTH_SECRET` | NextAuth secret |
| `NEXT_PUBLIC_SITE_URL` | Public URL, e.g. `https://www.pachecoeandrade.com.br` (canonical links, sitemap). Falls back to Vercel's production URL. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Image uploads |
| `NEON_FETCH_ENDPOINT` | Optional: point the Neon driver at a local HTTP endpoint (local testing) |

## Code map

- `src/app/(site)/`: public website pages; `src/components/site/`: its components.
- `src/app/admin/`: back-office; `src/components/admin/`: shared forms and uploaders.
- `src/lib/site/settings.ts`: the settings model, with defaults, validation, themes and sections.
  Settings are stored as one JSON row (`site_settings`), so new options don't need migrations.
  The row id (`default`) is where a tenant id will go in a future white-label version.
- `src/lib/site/data.ts`: cached public queries. Back-office saves revalidate them immediately.

## Partner catalogue

**Compartilhar com parceiro** (`/admin`) copies `/imoveis?parceiro=1`: the same catalogue without the
company's contacts (WhatsApp, phone, e-mail, address, social links) or contact forms, for partner
realtors to send to their own clients. Name, logo and CRECI stay. Every link and the **Compartilhar**
button on each property keep the parameter; home, about and contact redirect to the catalogue.
Partner pages are `noindex`. Use `SiteLink`/`sitePath` (not `next/link`) for links between public
pages, otherwise the parameter is lost. The parameter is a convenience, not access control: removing
it from the URL opens the regular site. See `src/lib/site/partner.ts`.
