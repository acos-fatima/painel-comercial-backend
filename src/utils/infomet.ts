import * as cheerio from "cheerio";

function normalizeText(s: string) {
  return s.replace(/\s+/g, " ").trim();
}

export function parseInfometHeadlines(html: string) {
  const $ = cheerio.load(html);

  const items = $("a[href*='noticias-ler.php?cod=']")
    .map((_, el) => {
      const title = normalizeText($(el).text());
      const url = $(el).attr("href") || "";

      const block = $(el).closest("td");
      const catA = block.find("a[href*='noticias-busca.php?secao=']").first();
      const category = normalizeText(catA.text());

      return {
        category: category || null,
        title,
        url,
      };
    })
    .get();

  const seen = new Set<string>();
  const unique = items.filter((x) => {
    const key = `${x.title}||${x.url}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return {
    highlight: unique[0] ?? null,
    items: unique,
  };
}
