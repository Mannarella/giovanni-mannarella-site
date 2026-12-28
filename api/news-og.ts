/**
 * Anteprima social degli articoli.
 *
 * vercel.json instrada qui le richieste a /archivio-news?news=<slug>. La funzione
 * restituisce la stessa pagina del sito (index.html), ma con titolo, descrizione
 * e tag Open Graph dell'articolo, così LinkedIn, WhatsApp, Facebook ecc. mostrano
 * l'anteprima dell'articolo invece di quella generica del sito. Per chi apre il
 * link nel browser non cambia nulla: la pagina si carica e apre l'articolo.
 */

const SITE_NAME = "Giovanni Mannarella - Progettazione e Consulenza";
const SITE_URL = "https://www.mannarella.com";

interface NewsItem {
  title: string;
  description?: string;
}

/** Copia di client/src/lib/newsSlug.ts: le due funzioni devono restare identiche (vedi newsOg.test.ts). */
export function newsSlug(news: { title: string }): string {
  return news.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Sostituisce titolo, descrizione e tag di anteprima predefiniti con quelli dell'articolo. */
export function injectArticleMeta(html: string, news: NewsItem, slug: string): string {
  const url = `${SITE_URL}/archivio-news?news=${slug}`;
  const description = (news.description ?? "").trim();
  const tags = [
    `<title>${esc(news.title)} | Giovanni Mannarella</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="it_IT" />`,
    `<meta property="og:title" content="${esc(news.title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${SITE_URL}/images/logo.png" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(news.title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
  ].join("\n    ");
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta[^>]*name="description"[^>]*>/i, "")
    .replace(/<meta[^>]*data-og-default[^>]*>\s*/gi, "")
    .replace(/<\/head>/i, `    ${tags}\n  </head>`);
}

export default async function handler(req, res) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "www.mannarella.com";
  const proto = req.headers["x-forwarded-proto"] || "https";
  const base = `${proto}://${host}`;
  const slug = typeof req.query?.news === "string" ? req.query.news : "";

  let html: string;
  try {
    const page = await fetch(`${base}/index.html`);
    if (!page.ok) throw new Error(`index.html: ${page.status}`);
    html = await page.text();
  } catch (err) {
    console.error("news-og: pagina non disponibile", err);
    // In caso di problemi si torna alla pagina normale dell'archivio.
    res.setHeader("Location", "/archivio-news");
    return res.status(302).end();
  }

  try {
    const r = await fetch(`${base}/news.json`);
    const list: NewsItem[] = r.ok ? await r.json() : [];
    const found = Array.isArray(list) ? list.find((n) => n?.title && newsSlug(n) === slug) : undefined;
    if (found) html = injectArticleMeta(html, found, slug);
  } catch (err) {
    console.error("news-og: news.json non disponibile", err);
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=600, stale-while-revalidate=86400");
  return res.status(200).send(html);
}
