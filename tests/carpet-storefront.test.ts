import assert from "node:assert/strict";
import { test } from "node:test";
import { services } from "../lib/catalog";
import { isPublishedService } from "../lib/service-availability";
import { carpetOnly, carpetServiceId, carpetPublicPaths, carpetIndexPaths, isVisibleService, isHiddenPublicPath, isPublicRequestAllowed } from "../lib/public-offer";
import { locales, languageTags, localePath, splitLocale } from "../lib/i18n/routing";
import messages from "../lib/i18n/carpet-messages.json";
import { dictionary, translator } from "../lib/i18n";
import { carpetFaqs, carpetMetadataText, carpetMoney } from "../lib/carpet-site";
import { washingPriceList } from "../lib/washing-pricing";
import { washingEstimate } from "../lib/club";
import { publicAnalyticsPath } from "../lib/attribution";
import { pageMetadata, languageAlternates } from "../lib/seo";

test("only carpet cleaning is visible while every archived service and tariff is retained", () => {
  assert.equal(carpetOnly, true);
  assert.equal(services.filter(isPublishedService).filter(isVisibleService).length, 1);
  assert.equal(services.filter(isPublishedService).filter(isVisibleService)[0].id, carpetServiceId);
  assert.ok(services.length > 50, "catalog records were not deleted");
  assert.ok(services.some(service => service.slug === "servis-klime" && service.active));
  assert.ok(washingPriceList.some(group => group.title === "Pranje nameštaja"), "hidden tariffs remain available to historical operations");
  for (const service of services.filter(service => service.slug !== "pranje-tepiha")) assert.equal(isHiddenPublicPath(`/usluge/${service.slug}`), true);
  for (const path of ["/ddd", "/paketi", "/klub", "/kolekcije/useljenje", "/saveti/cena-redovnog-ciscenja", "/konsultacije"]) {
    assert.equal(isHiddenPublicPath(path), true, path);
    assert.equal(publicAnalyticsPath(path), null, path);
  }
  for (const path of carpetPublicPaths) assert.equal(isHiddenPublicPath(path), false);
  assert.deepEqual(carpetIndexPaths, ["/", "/usluge", "/usluge/pranje-tepiha", "/kontakt", "/o-nama"]);
});

test("all thirteen languages have complete carpet translations, stable prefixes and SEO alternates", () => {
  assert.deepEqual(locales, ["sr", "en", "es", "it", "fr", "de", "ru", "tr", "fil", "pt", "ar", "zh", "ja"]);
  const sourceKeys = Object.keys(messages.sr).sort();
  for (const locale of locales) {
    assert.deepEqual(Object.keys(messages[locale]).sort(), sourceKeys);
    assert.ok(Object.values(messages[locale]).every(text => text.trim().length > 0));
    const t = translator(locale);
    for (const source of sourceKeys) {
      assert.ok(source in dictionary(locale), `${locale}: ${source}`);
      if (locale !== "sr" && !["Kontakt", "Telefon", "Privatnost"].includes(source)) {
        // International words may be spelled identically; long text must be translated.
        if (source.length > 60) assert.notEqual(t(source), source, `${locale}: ${source}`);
      }
    }
    for (const [q, a] of carpetFaqs) assert.ok(q in messages[locale] && a in messages[locale]);
    for (const path of carpetPublicPaths) {
      const localized = localePath(path, locale);
      assert.deepEqual(splitLocale(localized), { locale, path });
      assert.equal(publicAnalyticsPath(localized), localized);
      const copy = carpetMetadataText(locale, path);
      const metadata = pageMetadata(locale, path, copy.title, copy.description);
      assert.equal(new URL(metadata.alternates!.canonical as string).pathname, localized);
      assert.equal(Object.keys(languageAlternates(path)).length, 14);
    }
    assert.deepEqual(splitLocale(`/${locale}x/contact`), { locale: "sr", path: `/${locale}x/contact` });
    assert.ok(carpetMoney(98000, locale).length > 3);
  }
  assert.equal(languageTags.ar, "ar");
  assert.match(translator("ar")("Pranje tepiha"), /\p{Script=Arabic}/u);
  assert.match(translator("ja")("Pranje tepiha"), /[カーペット]/u);
  assert.match(translator("zh")("Pranje tepiha"), /\p{Script=Han}/u);
});

test("public requests cannot resurrect hidden services, packages or upholstery extras", () => {
  const valid = { service_id: carpetServiceId };
  assert.equal(isPublicRequestAllowed(valid), true);
  assert.equal(isPublicRequestAllowed({ ...valid, commerce: { intent: "service" } }), true);
  for (const service of services.filter(service => service.id !== carpetServiceId)) assert.equal(isPublicRequestAllowed({ service_id: service.id }), false);
  for (const change of [
    { package: {} }, { commerce: { washing_extras: [{ key: "upholstery", count: 1 }] } },
    { commerce: { additional_service_ids: ["other"] } }, { commerce: { upgrade_ids: ["hidden-cables"] } },
    { commerce: { subscription_id: "family" } }, { commerce: { collection_id: "useljenje" } },
    { commerce: { intent: "managed" } }, { commerce: { plan_change: {} } }, { commerce: { cadence: "weekly" } },
  ]) assert.equal(isPublicRequestAllowed({ ...valid, ...change }), false);
});

test("carpet estimates keep the existing prices and separately selected transport", () => {
  assert.equal(washingEstimate({ area: 10, method: "wet", transport: false }), 980000);
  assert.equal(washingEstimate({ area: 10, method: "wet", transport: true }), 1080000);
  assert.equal(washingEstimate({ area: 10, method: "semi-dry", transport: false }), 1200000);
  assert.equal(washingEstimate({ area: 2.5, method: "semi-dry", transport: true }), 400000);
  assert.throws(() => washingEstimate({ area: 0, method: "wet", transport: false }));
  for (const locale of locales) {
    const home = carpetMetadataText(locale, "/");
    const catalog = carpetMetadataText(locale, "/usluge");
    assert.notEqual(home.title, catalog.title);
    assert.notEqual(home.description, catalog.description);
    assert.equal(carpetMetadataText(locale, "/paketi").noindex, true);
  }
});
