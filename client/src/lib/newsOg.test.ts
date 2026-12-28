import { describe, it, expect } from "vitest";
import { newsSlug } from "./newsSlug";
import { newsSlug as apiNewsSlug, injectArticleMeta } from "../../../api/news-og";
import news from "../../public/news.json";

describe("anteprima social degli articoli", () => {
  it("la funzione su Vercel calcola gli stessi slug del sito", () => {
    for (const n of news as { title: string }[]) {
      expect(apiNewsSlug(n)).toBe(newsSlug(n));
    }
  });

  it("sostituisce titolo, descrizione e tag predefiniti con quelli dell'articolo", () => {
    const html = `<html><head>
    <title>Sito</title>
    <meta name="description" content="Generica" />
    <meta property="og:title" content="Sito" data-og-default />
  </head><body></body></html>`;
    const out = injectArticleMeta(html, { title: 'Avviso "A" & B', description: "Descrizione <breve>" }, "avviso-a-b");
    expect(out).not.toContain("<title>Sito</title>");
    expect(out).not.toContain("Generica");
    expect(out).not.toContain("data-og-default");
    expect(out).toContain('<meta property="og:title" content="Avviso &quot;A&quot; &amp; B" />');
    expect(out).toContain('content="Descrizione &lt;breve&gt;"');
    expect(out).toContain('content="https://www.mannarella.com/archivio-news?news=avviso-a-b"');
    expect(out.match(/<title>/g)?.length).toBe(1);
  });
});
