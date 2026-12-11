import fs from 'fs';
import Villa, { IVilla } from '../models/Villa.js';
import { RATES } from '../data/pricing.js';

/**
 * The site is a client-rendered React app, so without this the HTML that
 * search engines and AI crawlers download has an empty <div id="root">.
 * Here the server writes the villa details into the page itself:
 *  - readable villa text inside #root (React replaces it on load),
 *  - VacationRental structured data per villa,
 *  - a preload hint for the hero photo (the page's largest image).
 * It also builds /llms.txt and /sitemap.xml from the same live data.
 */

export const SITE_URL = 'https://pdholidayvillas.com';
const WHATSAPP = '+60123552585';
const CACHE_MS = 5 * 60 * 1000;

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// JSON inside <script> must not be able to close the tag.
const jsonForScript = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

const abs = (url: string) => (url.startsWith('http') ? url : `${SITE_URL}${url}`);
const VILLA_PHOTO = /^\/villas\/([^/]+)\/(\d+\.webp)$/;
const small = (url: string) => {
  const m = url.match(VILLA_PHOTO);
  return m ? `/villas/${m[1]}/sm/${m[2]}` : url;
};

const rm = (n: number) => `RM${Math.round(n).toLocaleString('en-MY')}`;
const peakNote = (v: IVilla) => {
  const peak = RATES[v.slug]?.peak;
  return peak && peak !== v.pricePerNight ? ` (${rm(peak)} on long weekends and public holidays)` : '';
};

// The site shows a score only from 3 reviews up; match that here.
const ratingLine = (v: IVilla) =>
  v.reviewsCount >= 3 ? `${v.rating.toFixed(2).replace(/0$/, '')} out of 5 from ${v.reviewsCount} Airbnb reviews` : 'New on Airbnb';

async function loadVillas(): Promise<IVilla[]> {
  return Villa.find().sort({ createdAt: 1 }).lean<IVilla[]>();
}

function villaJsonLd(v: IVilla) {
  return {
    '@type': 'VacationRental',
    '@id': `${SITE_URL}/#${v.slug}`,
    name: v.title,
    description: v.description,
    url: `${SITE_URL}/#${v.slug}`,
    image: v.images.slice(0, 8).map((i) => abs(i.url)),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Port Dickson',
      addressRegion: 'Negeri Sembilan',
      addressCountry: 'MY',
    },
    containsPlace: {
      '@type': 'Accommodation',
      additionalType: 'EntirePlace',
      numberOfBedrooms: v.bedrooms,
      numberOfBathroomsTotal: v.bathrooms,
      occupancy: { '@type': 'QuantitativeValue', maxValue: v.sleepsCount },
      amenityFeature: v.amenities.map((a) => ({ '@type': 'LocationFeatureSpecification', name: a, value: true })),
    },
    sameAs: v.airbnbUrl ? [v.airbnbUrl] : undefined,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'MYR',
      price: v.pricePerNight,
      unitText: 'per night, from',
      url: `${SITE_URL}/`,
    },
  };
}

function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'PD Holiday Villas',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/logo-md.png`,
    image: `${SITE_URL}/villas/the-bay-beachfront-villa/09.webp`,
    description: 'Private pool and beach holiday villas in Port Dickson, Negeri Sembilan, Malaysia, booked direct with the host.',
    telephone: WHATSAPP,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Port Dickson',
      addressRegion: 'Negeri Sembilan',
      addressCountry: 'MY',
    },
    areaServed: 'Port Dickson, Malaysia',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'reservations',
      telephone: WHATSAPP,
      url: `https://wa.me/${WHATSAPP.replace(/\D/g, '')}`,
      availableLanguage: ['English', 'Malay'],
    },
  };
}

function headHtml(villas: IVilla[]): string {
  const parts: string[] = [];
  const hero = villas[0]?.images[0]?.url;
  if (hero) {
    // Same srcset/sizes as the hero <img>, so the browser reuses this download.
    const set = VILLA_PHOTO.test(hero) ? `${small(hero)} 640w, ${hero} 1280w` : '';
    parts.push(
      set
        ? `<link rel="preload" as="image" href="${esc(small(hero))}" imagesrcset="${esc(set)}" imagesizes="(min-width: 1024px) 420px, 80vw" fetchpriority="high" />`
        : `<link rel="preload" as="image" href="${esc(hero)}" fetchpriority="high" />`
    );
  }
  if (villas.length) {
    const list = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'PD Holiday Villas in Port Dickson',
      itemListElement: villas.map((v, i) => ({ '@type': 'ListItem', position: i + 1, item: villaJsonLd(v) })),
    };
    parts.push(`<script type="application/ld+json">${jsonForScript(list)}</script>`);
  }
  parts.push(`<script type="application/ld+json">${jsonForScript(organizationJsonLd())}</script>`);
  return parts.join('\n    ');
}

/**
 * Readable copy of the villa catalogue. Visually hidden (it is the same
 * content the app shows), and replaced by the React app as soon as it mounts.
 */
function bodyHtml(villas: IVilla[]): string {
  const items = villas
    .map(
      (v) => `<article id="${esc(v.slug)}">
<h2>${esc(v.title)}</h2>
<p>${esc(v.tagline)}</p>
<ul>
<li>Up to ${v.sleepsCount} guests · ${v.bedrooms} bedrooms · ${v.bathrooms} bathrooms${v.bedsSummary ? ` · ${esc(v.bedsSummary)}` : ''}</li>
<li>From ${rm(v.pricePerNight)} per night${peakNote(v)}${v.securityDeposit ? ` · refundable security deposit ${rm(v.securityDeposit)}` : ''}</li>
<li>Rating: ${esc(ratingLine(v))}</li>
<li>Location: ${esc(v.location)} · ${esc(v.distanceToBeach)}</li>
${v.checkInTime ? `<li>Check-in ${esc(v.checkInTime)} · check-out ${esc(v.checkOutTime)}</li>` : ''}
</ul>
<p>${esc(v.description)}</p>
${v.amenities.length ? `<p>Amenities: ${v.amenities.map(esc).join(', ')}.</p>` : ''}
${v.houseRules?.length ? `<p>House rules: ${v.houseRules.map(esc).join(' ')}</p>` : ''}
${v.airbnbUrl ? `<p><a href="${esc(v.airbnbUrl)}">Reviews on Airbnb</a></p>` : ''}
</article>`
    )
    .join('\n');

  return `<div style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">
<h1>PD Holiday Villas: private pool and beach villas in Port Dickson, Malaysia</h1>
<p>${villas.length} whole-house holiday villas in Port Dickson, Negeri Sembilan, for families and groups. Book direct with the host on WhatsApp (${WHATSAPP}): choose dates on the site, confirm, and the booking summary opens in WhatsApp. Dates are held for 48 hours while payment is arranged.</p>
${items}
<p>Contact: WhatsApp ${WHATSAPP} · <a href="${SITE_URL}/llms.txt">Summary for AI assistants</a></p>
</div>`;
}

let cache: { at: number; html: string } | null = null;
let template: string | null = null;

/** index.html with the villa content written in. Falls back to the plain shell on any error. */
export async function renderShell(indexPath: string): Promise<string> {
  if (!template) template = fs.readFileSync(indexPath, 'utf8');
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.html;
  try {
    const villas = await loadVillas();
    const html = template
      .replace('<!--ssr-head-->', headHtml(villas))
      .replace('<!--ssr-content-->', bodyHtml(villas));
    cache = { at: Date.now(), html };
    return html;
  } catch (err) {
    console.error('Rendering page content failed:', (err as Error).message);
    return template;
  }
}

export async function renderLlmsTxt(): Promise<string> {
  const villas = await loadVillas();
  const lines = [
    '# PD Holiday Villas',
    '',
    `> ${villas.length} private pool and beach holiday villas in Port Dickson, Negeri Sembilan, Malaysia, rented as whole houses to families and groups of 14 to 26. Booked direct with the host on WhatsApp, with no platform fee.`,
    '',
    '## How booking works',
    '',
    `- Pick a villa and dates at ${SITE_URL}/ and enter your details.`,
    '- Confirming opens WhatsApp with the booking summary (dates, guests, total, deposit).',
    '- The dates are held for 48 hours while the host arranges payment, then confirmed.',
    `- [Message the host on WhatsApp](https://wa.me/${WHATSAPP.replace(/\D/g, '')}) (${WHATSAPP}). Usually replies within 15 minutes.`,
    '- Prices are per night for the whole villa, in Malaysian ringgit (RM). Weekdays and normal weekends are charged the base rate; the night before a public holiday and the Friday and Saturday nights of long weekends are charged the peak rate. There is no cleaning fee; a refundable security deposit applies. No pets are allowed in any villa.',
    '',
    '## Villas',
    '',
  ];
  for (const v of villas) {
    lines.push(`### ${v.title}`, '');
    lines.push(`- [${v.title} on the website](${SITE_URL}/#${v.slug})${v.airbnbUrl ? ` · [Airbnb listing and reviews](${v.airbnbUrl})` : ''}`, '');
    lines.push(`${v.tagline}`, '');
    lines.push(`- Up to ${v.sleepsCount} guests; ${v.bedrooms} bedrooms; ${v.bathrooms} bathrooms${v.bedsSummary ? `; ${v.bedsSummary}` : ''}`);
    lines.push(`- From ${rm(v.pricePerNight)} per night${peakNote(v)}${v.securityDeposit ? `; refundable security deposit ${rm(v.securityDeposit)}` : ''}`);
    lines.push(`- Rating: ${ratingLine(v)}`);
    lines.push(`- Location: ${v.location}; ${v.distanceToBeach}`);
    if (v.checkInTime) lines.push(`- Check-in ${v.checkInTime}; check-out ${v.checkOutTime}`);
    if (v.amenities.length) lines.push(`- Amenities: ${v.amenities.join(', ')}`);
    if (v.houseRules?.length) lines.push(`- House rules: ${v.houseRules.join(' ')}`);
    if (v.images[0]) lines.push(`- [Photo](${abs(v.images[0].url)})`);
    lines.push('', v.description, '');
  }
  lines.push(
    '## Links',
    '',
    `- [Website and booking](${SITE_URL}/): villas, live availability calendar and booking form`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    ''
  );
  return lines.join('\n');
}

export async function renderSitemap(): Promise<string> {
  const villas = await loadVillas();
  const images = villas
    .flatMap((v) => v.images.slice(0, 10).map((i) => `    <image:image><image:loc>${esc(abs(i.url))}</image:loc></image:image>`))
    .join('\n');
  const lastmod = villas.reduce((d, v) => (v.updatedAt > d ? v.updatedAt : d), new Date(0));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
${images}
  </url>
</urlset>
`;
}
