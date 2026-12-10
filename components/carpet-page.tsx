import Image from "next/image";
import { ArrowRight, Check, Droplets, Truck, Sparkles } from "lucide-react";
import { getLocale, getTranslator } from "@/lib/i18n/server";
import { configured } from "@/lib/supabase";
import { growthReady, getServices } from "@/lib/data";
import { carpetBusiness, carpetFaqs, carpetMoney } from "@/lib/carpet-site";
import { carpetServiceSlug } from "@/lib/public-offer";
import { absoluteUrl, siteUrl } from "@/lib/seo";
import { languageTags } from "@/lib/i18n/routing";
import { washingPriceList } from "@/lib/washing-pricing";
import { StructuredData } from "./structured-data";
import { ViewEvent } from "./analytics-consent";
import { CarpetRequestForm } from "./carpet-request-form";
import Link from "./localized-link";

export async function CarpetContact() {
  const t = await getTranslator();
  const contact = carpetBusiness();
  return <div className="carpet-contact-lines"><a href={contact.phoneHref}><span>{t("Pozovite nas")}</span><bdi>{contact.phone}</bdi></a><a href={`mailto:${contact.email}`}><span>{t("Pošaljite email")}</span><bdi>{contact.email}</bdi></a></div>;
}

async function CarpetPrices() {
  const t = await getTranslator(); const locale = await getLocale();
  const rows = [...washingPriceList[0].items, ...washingPriceList[1].items];
  return <section id="cenovnik" className="carpet-section carpet-price-section"><div className="carpet-section-heading"><span className="carpet-eyebrow">casa practica</span><h2>{t("Cenovnik")}</h2></div>
    <div className="carpet-price-table"><table><thead><tr><th scope="col">{t("Postupak")}</th><th scope="col">{t("Cena")}</th></tr></thead><tbody>{rows.map(item => <tr key={item.name}><th scope="row">{t(item.name)}{item.detail && <small>{t(item.detail)}</small>}</th><td><bdi>{carpetMoney(item.price!, locale)}</bdi><small>{t(item.unit!)}</small></td></tr>)}</tbody></table></div>
    <p className="carpet-small">{t("Cene su u dinarima. Konačnu površinu, vrstu pranja i transport potvrđujemo pre rada. Slanje zahteva ne podrazumeva plaćanje.")}</p>
  </section>;
}

async function CarpetHomeHero() {
  const t = await getTranslator();
  return <section className="casa-hero carpet-home-hero">
    <Image className="casa-hero-poster" src="/images/services/pranje-tepiha.webp" alt={t("Tepih tokom dubinskog pranja")} fill sizes="100vw" preload />
    <div className="hero-shade" />
    <Link href="#kako-funkcionise" className="hero-news"><Truck size={16} aria-hidden="true" /><span>{t("Preuzimanje i vraćanje po dogovoru")}</span></Link>
    <div className="casa-hero-copy">
      <h1>{t("Pranje tepiha u Beogradu")}</h1>
      <p>{t("Peremo tepihe u Beogradu, uz izbor postupka prema materijalu i stanju. Preuzimanje, vraćanje, cenu i termin dogovaramo pre početka pranja.")}</p>
    </div>
    <div className="casa-hero-bottom">
      <Link className="hero-start" href="#zahtev"><span><Sparkles size={17} aria-hidden="true" />{t("Zakažite pranje")}</span><span className="hero-start-icon"><ArrowRight size={20} aria-hidden="true" /></span></Link>
      <Link className="carpet-hero-price-link" href="#cenovnik">{t("Pogledajte cenovnik")}</Link>
    </div>
  </section>;
}

export async function CarpetPage({ kind }: { kind: "home" | "catalog" | "service" }) {
  const t = await getTranslator(); const locale = await getLocale(); const contact = carpetBusiness();
  const service = (await getServices()).find(item => item.slug === carpetServiceSlug);
  const ready = Boolean(service && configured() && await growthReady());
  const path = kind === "home" ? "/" : kind === "catalog" ? "/usluge" : "/usluge/pranje-tepiha";
  const url = absoluteUrl(path, locale);
  const description = t("Peremo tepihe u Beogradu, uz izbor postupka prema materijalu i stanju. Preuzimanje, vraćanje, cenu i termin dogovaramo pre početka pranja.");
  const organization = { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "casa practica", url: siteUrl, telephone: contact.phone, email: contact.email, ...(contact.legalName ? { legalName: contact.legalName } : {}) };
  const methods = [
    { name: "Dubinsko, mokro pranje", text: "Sintetika, šegi, vuneni i debeli tepisi", Icon: Droplets },
    { name: "Polusuvo pranje bez ispiranja", text: "Persijski, svileni i viskozni tepisi", Icon: Sparkles },
    { name: "Odvoz i dovoz tepiha", text: "Transport se obračunava posebno. Dostupnost za vašu adresu i termin potvrđuje tim.", Icon: Truck },
  ];
  const steps = [
    ["Pošaljite podatke o tepihu", "Navedite broj tepiha, dimenzije, materijal i deo Beograda."],
    ["Potvrdimo cenu i preuzimanje", "Tim potvrđuje postupak, ponudu i termin preuzimanja za vašu adresu."],
    ["Pranje i dogovoren povratak", "Posle pranja dogovaramo vraćanje tepiha. Očekivano trajanje i uslove sušenja potvrđujemo prema vrsti tepiha."],
  ];
  return <div className="carpet-site"><ViewEvent context={kind === "home" ? "home" : kind === "catalog" ? "catalog" : `service:${service?.id || "carpet"}`} />
    <StructuredData data={{ "@context": "https://schema.org", "@graph": [organization,
      { "@type": "WebPage", "@id": `${url}#webpage`, url, name: t("Pranje tepiha u Beogradu"), description, inLanguage: languageTags[locale] },
      { "@type": "Service", "@id": `${absoluteUrl("/usluge/pranje-tepiha", locale)}#service`, name: t("Pranje tepiha"), serviceType: t("Pranje tepiha"), description, url: absoluteUrl("/usluge/pranje-tepiha", locale), image: `${siteUrl}/images/services/pranje-tepiha.webp`, areaServed: { "@type": "City", name: "Belgrade" }, provider: { "@id": `${siteUrl}/#organization` }, offers: washingPriceList[0].items.map(item => ({ "@type": "Offer", name: t(item.name), priceSpecification: { "@type": "UnitPriceSpecification", price: item.price! / 100, priceCurrency: "RSD", unitCode: "MTK", unitText: "m²" } })) },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: t("Početna"), item: absoluteUrl("/", locale) }, ...(kind !== "home" ? [{ "@type": "ListItem", position: 2, name: t("Pranje tepiha"), item: url }] : [])] },
    ] }} />
    {kind === "home" ? <CarpetHomeHero /> : <section className="carpet-hero carpet-container"><div className="carpet-hero-copy"><span className="carpet-eyebrow">{t("Servis za pranje tepiha")}</span><h1>{t(kind === "catalog" ? "Servis za pranje tepiha" : "Pranje tepiha u Beogradu")}</h1><p className="carpet-lead">{kind === "service" ? t("Navedite dimenzije, materijal i mrlje koje želite da procenimo. Tim potvrđuje odgovarajuće pranje, transport i konačnu ponudu.") : description}</p>
      <div className="carpet-hero-actions"><Link className="carpet-button" href="#zahtev">{t("Zakažite pranje")}<ArrowRight size={18} aria-hidden="true" /></Link><Link className="carpet-text-link" href="#cenovnik">{t("Pogledajte cenovnik")}</Link></div><p className="carpet-hero-note"><Check size={16} aria-hidden="true" />{t("Preuzimanje i vraćanje po dogovoru")}</p>
    </div><div className="carpet-hero-photo"><Image src="/images/services/pranje-tepiha.webp" alt={t("Tepih tokom dubinskog pranja")} width={900} height={600} sizes="(max-width: 760px) 100vw, 55vw" preload /><span>{t("Čist tepih. Prijatan dom.")}</span></div></section>}
    <div className="carpet-container"><section className="carpet-section"><div className="carpet-section-heading"><span className="carpet-eyebrow">{t("Pranje tepiha")}</span><h2>{t("Pažljivo pranje prema vrsti tepiha")}</h2></div><div className="carpet-methods">{methods.map(({name,text,Icon}) => <article key={name}><Icon size={28} strokeWidth={1.5} aria-hidden="true" /><h3>{t(name)}</h3><p>{t(text)}</p></article>)}</div><p className="carpet-small">{t("Vrstu pranja potvrđujemo nakon procene materijala, boje i stanja tepiha.")}</p></section>
      <CarpetPrices />
      <section id="kako-funkcionise" className="carpet-section"><div className="carpet-section-heading"><h2>{t("Kako funkcioniše")}</h2></div><ol className="carpet-steps">{steps.map(([title,text],index) => <li key={title}><span aria-hidden="true">0{index+1}</span><h3>{t(title)}</h3><p>{t(text)}</p></li>)}</ol></section>
      <section id="pitanja" className="carpet-section carpet-faq"><div className="carpet-section-heading"><h2>{t("Česta pitanja")}</h2></div>{carpetFaqs.map(([q,a]) => <details key={q}><summary>{t(q)}</summary><p>{t(a)}</p></details>)}</section>
      <section id="zahtev" className="carpet-section carpet-booking"><div><span className="carpet-eyebrow">{t("Kontakt")}</span><h2>{t("Zahtev za pranje tepiha")}</h2><p>{t("Navedite dimenzije, materijal i mrlje koje želite da procenimo. Tim potvrđuje odgovarajuće pranje, transport i konačnu ponudu.")}</p><CarpetContact /></div><CarpetRequestForm ready={ready} /></section>
    </div>
  </div>;
}

export async function CarpetInfoPage({ kind }: { kind: "contact" | "about" | "privacy" | "terms" }) {
  const t = await getTranslator();
  const titles = { contact: "Kontakt za pranje tepiha u Beogradu", about: "O nama", privacy: "Obaveštenje o privatnosti", terms: "Uslovi korišćenja" };
  const privacy = [
    ["Podaci za dogovor o pranju", "Prikupljamo ime, telefon, deo grada i podatke o tepihu koje pošaljete radi procene i dogovora o pranju. Email je opcioni. Ne unosite osetljive podatke u napomenu."],
    ["Analitika i izbor privatnosti", "Analitika se uključuje samo uz vaš izbor. Beleže se javna stranica, jezik, okvirna vrsta uređaja i aktivnost sesije bez imena i kontakta. Izbor možete promeniti kroz podešavanja privatnosti."],
    ["Kontakt", "Za pitanja o podacima, ispravku ili zahtev za brisanje kontaktirajte nas telefonom ili emailom navedenim na ovoj stranici."],
  ];
  const terms = [
    ["Zahtev i potvrda usluge", "Slanje zahteva ne potvrđuje rezervaciju niti pokreće naplatu. Vrstu pranja, površinu, cenu, transport i termin prvo dogovarate sa timom."],
    ["Promene termina i reklamacije", "Za promenu termina ili pitanja o pranju kontaktirajte nas uz broj zahteva. Posebne uslove, očekivani rezultat i postupak reklamacije dogovaramo pre prihvatanja ponude."],
  ];
  const sections = kind === "privacy" ? privacy : kind === "terms" ? terms : [];
  return <div className="carpet-site carpet-container carpet-info"><ViewEvent context={kind === "contact" ? "contact" : kind === "about" ? "about" : "info"} /><span className="carpet-eyebrow">casa practica</span><h1>{t(titles[kind])}</h1>
    {(kind === "about" || kind === "contact") && <p className="carpet-lead">{t(kind === "about" ? "casa practica je servis za pranje tepiha u Beogradu. Organizujemo procenu, odgovarajući postupak pranja i dogovoreno preuzimanje i vraćanje, uz jasnu ponudu pre početka." : "Navedite dimenzije, materijal i mrlje koje želite da procenimo. Tim potvrđuje odgovarajuće pranje, transport i konačnu ponudu.")}</p>}
    {sections.map(([title,text]) => <section key={title}><h2>{t(title)}</h2><p>{t(text)}</p></section>)}
    <CarpetContact />
    {kind === "contact" ? <section id="zahtev" className="carpet-info-form"><h2>{t("Zahtev za pranje tepiha")}</h2><CarpetRequestForm ready={Boolean(configured() && await growthReady() && (await getServices()).some(service => service.slug === carpetServiceSlug))} /></section> : kind === "about" && <Link href="/kontakt#zahtev" className="carpet-button">{t("Zakažite pranje")}<ArrowRight size={18} /></Link>}
  </div>;
}
