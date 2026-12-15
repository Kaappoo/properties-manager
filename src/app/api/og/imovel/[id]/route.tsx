import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { getPropertyForSite, getSiteSettings } from '@/lib/site/data';
import { formatPrice } from '@/lib/site/format';
import { THEME_PRESETS } from '@/lib/site/settings';
import { readableOn, themePrimary } from '@/lib/site/theme';

/**
 * Link preview image (og:image) for a property: photo on the left, price, title,
 * location and specs on the right, in the tenant's theme colors. WhatsApp,
 * iMessage, Telegram, Facebook and X show it when the property link is pasted.
 *
 * Served as JPEG: a 1200×630 PNG with a photo weighs ~1 MB, and WhatsApp drops
 * the preview image when it is too heavy.
 */

const WIDTH = 1200;
const HEIGHT = 630;
const PHOTO_WIDTH = 620;

type Props = { params: Promise<{ id: string }> };

/** Asks Cloudinary for a photo already cropped to the card, instead of the full-size upload. */
function cardPhotoUrl(url: string) {
  return url.includes('res.cloudinary.com') && url.includes('/upload/')
    ? url.replace('/upload/', `/upload/c_fill,g_auto,w_${PHOTO_WIDTH},h_${HEIGHT},f_jpg,q_auto/`)
    : url;
}

/** The photo as a data URL, or null if it cannot be loaded (the card is then drawn without it). */
async function loadPhoto(url: string | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(cardPhotoUrl(url), { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(PHOTO_WIDTH, HEIGHT, { fit: 'cover' })
      .jpeg({ quality: 85 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
  } catch (err) {
    console.error('OG image: failed to load property photo', err);
    return null;
  }
}

export async function GET(_req: Request, { params }: Props) {
  const { id } = await params;
  const [p, settings] = await Promise.all([getPropertyForSite(id), getSiteSettings()]);
  if (!p) return new Response('Not found', { status: 404 });

  const preset = THEME_PRESETS[settings.theme.preset] ?? THEME_PRESETS['noite-dourada'];
  const primary = themePrimary(settings.theme);
  const onPrimary = readableOn(primary);
  const photo = await loadPhoto([p.image, ...p.images].find(Boolean));

  const place = [p.neighborhood, p.city].filter(Boolean).join(', ');
  const badge = p.isSold ? 'Vendido' : !p.isActive ? 'Indisponível' : p.type === 'Aluguel' ? 'Para alugar' : 'À venda';
  const specs = [
    p.bedrooms ? { value: String(p.bedrooms), label: p.bedrooms === 1 ? 'quarto' : 'quartos' } : null,
    p.area ? { value: `${p.area}`, label: 'm²' } : null,
    p.parkingSpots ? { value: String(p.parkingSpots), label: p.parkingSpots === 1 ? 'vaga' : 'vagas' } : null,
  ].filter((s): s is { value: string; label: string } => s !== null);
  const title = p.title.length > 70 ? `${p.title.slice(0, 67).trimEnd()}…` : p.title;
  const infoWidth = photo ? WIDTH - PHOTO_WIDTH : WIDTH;

  const png = new ImageResponse(
    (
      <div style={{ width: WIDTH, height: HEIGHT, display: 'flex', background: preset.background, color: preset.foreground }}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={photo} width={PHOTO_WIDTH} height={HEIGHT} style={{ objectFit: 'cover' }} />
        )}
        <div
          style={{
            width: infoWidth,
            height: HEIGHT,
            display: 'flex',
            flexDirection: 'column',
            padding: '52px 56px',
            borderLeft: photo ? `8px solid ${primary}` : 'none',
          }}
        >
          <div style={{ display: 'flex', gap: 12 }}>
            <div
              style={{
                display: 'flex',
                background: primary,
                color: onPrimary,
                fontSize: 24,
                fontWeight: 700,
                padding: '8px 18px',
                borderRadius: 999,
              }}
            >
              {badge}
            </div>
            <div
              style={{
                display: 'flex',
                border: `2px solid ${preset.border}`,
                color: preset.mutedForeground,
                fontSize: 24,
                padding: '6px 18px',
                borderRadius: 999,
              }}
            >
              {p.kind}
            </div>
          </div>

          {settings.listing.showPrice && p.price > 0 && (
            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 36, color: primary }}>
              <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1 }}>{formatPrice(p.price)}</div>
              {p.type === 'Aluguel' && <div style={{ fontSize: 30, marginLeft: 8 }}>/mês</div>}
            </div>
          )}

          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, lineHeight: 1.2, marginTop: 24 }}>{title}</div>
          {place && (
            <div style={{ display: 'flex', fontSize: 28, color: preset.mutedForeground, marginTop: 14 }}>{place}</div>
          )}

          <div style={{ display: 'flex', flexGrow: 1 }} />

          {specs.length > 0 && (
            <div style={{ display: 'flex', gap: 40, marginBottom: 28 }}>
              {specs.map((s) => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <div style={{ fontSize: 40, fontWeight: 800 }}>{s.value}</div>
                  <div style={{ fontSize: 26, color: preset.mutedForeground }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              borderTop: `2px solid ${preset.border}`,
              paddingTop: 22,
              fontSize: 26,
              fontWeight: 700,
              color: preset.foreground,
            }}
          >
            {settings.company.name}
          </div>
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT }
  );

  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      'content-type': 'image/jpeg',
      // The page URL carries a version (see generateMetadata), so a long cache is safe.
      'cache-control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
