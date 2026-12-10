// Run against a production preview: TEST_SITE_URL=http://localhost:3110 node --import tsx scripts/check-carpet-site.mjs
import assert from "node:assert/strict";
import { locales, languageTags, localePath } from "../lib/i18n/routing.ts";
import { carpetPublicPaths, carpetIndexPaths } from "../lib/public-offer.ts";
import { carpetMetadataText } from "../lib/carpet-site.ts";
import { translator } from "../lib/i18n/index.ts";
const base = process.env.TEST_SITE_URL || "http://localhost:3110";
let pages = 0, hidden = 0;
const visible = locales.flatMap(locale => carpetPublicPaths.map(path => ({ locale, path, url: localePath(path, locale) })));
for (let i = 0; i < visible.length; i += 5) await Promise.all(visible.slice(i, i + 5).map(async ({ locale, path, url }) => {
  const response = await fetch(base + url, { headers: { "User-Agent": "Googlebot" } });
  assert.equal(response.status, 200, url);
  const html = await response.text();
  const t = translator(locale);
  assert.ok(html.includes(`lang="${languageTags[locale]}"`), `${url}: language`);
  assert.ok(html.includes(`dir="${locale === "ar" ? "rtl" : "ltr"}"`), `${url}: direction`);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${url}: H1`);
  assert.ok(html.includes(t("Pranje tepiha")), `${url}: translated navigation`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  assert.equal(new URL(canonical[1]).pathname, url, `${url}: canonical`);
  assert.equal((html.match(/rel="alternate" hrefLang=/g) || []).length, carpetMetadataText(locale, path).noindex ? 0 : 14, `${url}: language alternates`);
  assert.doesNotMatch(html, /href="(?:\/(?:en|es|it|fr|de|ru|tr|fil|pt|ar|zh|ja))?\/(?:ddd|paketi|kolekcije|klub|saveti|konsultacije)(?:[\/#?"])/, `${url}: no hidden links`);
  assert.ok(!html.includes("Montaža TV-a") && !html.includes("Servis klime"), `${url}: no unrelated offer copy in the HTML or serialized dictionary`);
  const graphs = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  for (const graph of graphs) {
    const service = graph["@graph"]?.find(node => node["@type"] === "Service");
    if (service) {
      assert.equal(service.name, t("Pranje tepiha"));
      assert.equal(new URL(service.url).pathname, localePath("/usluge/pranje-tepiha", locale));
      assert.equal(service.offers.length, 2);
    }
  }
  pages++;
}));
const archived = ["/ddd", "/paketi", "/klub", "/kolekcije/useljenje", "/saveti/cena-redovnog-ciscenja", "/konsultacije", "/usluge/servis-klime", "/usluge/selidbe-stanova-i-kuca"];
for (const locale of locales) await Promise.all(archived.map(async path => {
  const response = await fetch(base + localePath(path, locale), { redirect: "manual" });
  assert.equal(response.status, 404, `${locale}: ${path}`);
  assert.match(response.headers.get("x-robots-tag"), /noindex/);
  hidden++;
}));
const xml = await (await fetch(base + "/sitemap.xml")).text();
assert.equal((xml.match(/<loc>/g) || []).length, carpetIndexPaths.length * locales.length);
for (const locale of locales) for (const path of carpetIndexPaths) assert.ok(xml.includes(localePath(path, locale) + "</loc>"));
assert.ok(!xml.includes("servis-klime") && !xml.includes("paketi") && !xml.includes("kolekcije"));
const robots = await (await fetch(base + "/robots.txt")).text();
assert.match(robots, /Allow: \//);
assert.match(robots, /Disallow: \/api\//);
console.log(JSON.stringify({ pages, languages: locales.length, hiddenPages: hidden, sitemapUrls: carpetIndexPaths.length * locales.length, status: "passed" }));
