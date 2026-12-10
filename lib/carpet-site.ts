import { translator } from "./i18n";
import type { Locale } from "./i18n/routing";
import { businessDetails } from "./business";
import { carpetPublicPaths } from "./public-offer";

export function carpetBusiness() {
  const configured = businessDetails();
  // Public contact supplied by the owner; never infer an address or opening hours.
  const phone = configured.phone || "+381 62 9751270";
  return { legalName: configured.legalName, phone, phoneHref: configured.phoneHref || "tel:+381629751270", email: configured.email || "office@casapractica.rs" };
}

export function carpetMetadataText(locale: Locale, path: string) {
  const t = translator(locale);
  const titles: Record<string, string> = {
    "/": "Pranje tepiha u Beogradu",
    "/usluge": "Servis za pranje tepiha",
    "/usluge/pranje-tepiha": "Pranje tepiha u Beogradu",
    "/kontakt": "Kontakt za pranje tepiha u Beogradu",
    "/o-nama": "O nama",
    "/privatnost": "Obaveštenje o privatnosti",
    "/uslovi": "Uslovi korišćenja",
  };
  return {
    title: t(titles[path] || "Pranje tepiha"),
    description: t(path === "/usluge" ? "Peremo tepihe u Beogradu, uz izbor postupka prema materijalu i stanju. Preuzimanje, vraćanje, cenu i termin dogovaramo pre početka pranja." : path === "/o-nama" ? "casa practica je servis za pranje tepiha u Beogradu. Organizujemo procenu, odgovarajući postupak pranja i dogovoreno preuzimanje i vraćanje, uz jasnu ponudu pre početka." : path === "/kontakt" || path === "/usluge/pranje-tepiha" ? "Navedite dimenzije, materijal i mrlje koje želite da procenimo. Tim potvrđuje odgovarajuće pranje, transport i konačnu ponudu." : "Pranje, preuzimanje i vraćanje tepiha u Beogradu. Cene i postupak dogovaramo prema materijalu, površini i stanju tepiha."),
    noindex: !(carpetPublicPaths as readonly string[]).includes(path) || ["/privatnost", "/uslovi"].includes(path),
  };
}

export { carpetMoney } from "./carpet-pricing";

export const carpetFaqs = [
  ["Kako se računa cena pranja tepiha?", "Cena pranja računa se prema potvrđenoj površini u kvadratnim metrima i izabranoj vrsti pranja. Odvoz i dovoz dodaju se samo kada su dogovoreni."],
  ["Da li perete osetljive tepihe?", "Za persijske, svilene i viskozne tepihe procenjujemo polusuvi postupak. Konačan način zavisi od materijala, postojanosti boje i stanja tepiha."],
  ["Koliko traje pranje i vraćanje?", "Trajanje zavisi od materijala, obima i sušenja. Očekivani rok potvrđujemo pri dogovoru; ne obećavamo isti rok za sve tepihe."],
  ["Da li sve mrlje mogu da se uklone?", "Rezultat zavisi od vrste i starosti mrlje, materijala i ranijih tretmana. Stanje procenjujemo pre pranja i ne garantujemo uklanjanje svake mrlje."],
] as const;
