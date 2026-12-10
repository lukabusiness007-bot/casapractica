"use client";
import { useState, type FormEvent } from "react";
import { useLocale, useTranslation } from "./locale-provider";
import Link from "./localized-link";
import { washingEstimate } from "@/lib/club";
import { carpetMoney } from "@/lib/carpet-pricing";
import { carpetServiceId } from "@/lib/public-offer";
import { analyticsSession, analyticsAttribution, track } from "@/lib/analytics-client";

export function CarpetRequestForm({ ready }: { ready: boolean }) {
  const t = useTranslation();
  const locale = useLocale();
  const [area, setArea] = useState("");
  const [method, setMethod] = useState("unknown");
  const [transport, setTransport] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const amount = Number(area.replace(",", "."));
  const selection = amount > 0 && amount <= 1000 && (method === "wet" || method === "semi-dry") ? { area: amount, method, transport } as const : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !ready) return;
    setError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const location = String(form.get("location") || "").trim();
    const email = String(form.get("email") || "").trim();
    if (name.length < 2 || !/^\+?[\d\s()\-]{8,22}$/.test(phone) || location.length < 3 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || (area && (!Number.isFinite(amount) || amount <= 0 || amount > 1000))) {
      setError(t("Proverite ime, telefon i lokaciju.")); return;
    }
    setBusy(true);
    try {
      const details = [String(form.get("note") || ""), `Language: ${locale}`, `Area (m²): ${area || "unknown"}; method: ${method}; transport requested: ${transport}`].filter(Boolean).join("\n");
      const response = await fetch("/api/zahtevi", {
        method: "POST", headers: { "Content-Type": "application/json", "Accept-Language": locale },
        body: JSON.stringify({ service_id: carpetServiceId, name, phone, location, email: email || null, note: details, website: form.get("website") || "", commerce: { ...(selection ? { washing: selection } : {}), contact_preference: "phone" }, analytics_session_id: analyticsSession(), attribution: analyticsAttribution() }),
      });
      const body = await response.json();
      if (!response.ok || typeof body.reference !== "string") throw new Error("Request failed");
      setReference(body.reference);
      track("lead_submit", `service:${carpetServiceId}`);
    } catch {
      setError(t("Zahtev trenutno nije poslat. Pokušajte ponovo ili nas kontaktirajte telefonom ili emailom."));
    } finally { setBusy(false); }
  }
  if (reference) return <div className="carpet-form-success" role="status"><h3>{t("Zahtev je primljen.")}</h3><p>{t("Broj zahteva")}: <bdi>{reference}</bdi></p><p>{t("Javićemo se radi dogovora o pranju i preuzimanju.")}</p></div>;
  return <form onSubmit={submit} noValidate className="carpet-form" aria-label={t("Zahtev za pranje tepiha")}>
    <div className="carpet-form-grid">
      <label>{t("Ime i prezime")}<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label>{t("Telefon")}<input name="phone" type="tel" autoComplete="tel" dir="ltr" required maxLength={22} /></label>
      <label>{t("Deo Beograda")}<input name="location" autoComplete="address-level2" required minLength={3} maxLength={240} /></label>
      <label>{t("Email (opciono)")}<input name="email" type="email" autoComplete="email" dir="ltr" maxLength={254} /></label>
      <label>{t("Površina tepiha (m², opciono)")}<input name="area" inputMode="decimal" value={area} onChange={event => setArea(event.target.value)} maxLength={12} /></label>
      <label>{t("Vrsta pranja")}<select value={method} onChange={event => setMethod(event.target.value)}>
        <option value="unknown">{t("Nisam siguran — potrebna je procena")}</option><option value="wet">{t("Dubinsko, mokro pranje")}</option><option value="semi-dry">{t("Polusuvo pranje bez ispiranja")}</option>
      </select></label>
    </div>
    <label className="carpet-checkbox"><input type="checkbox" checked={transport} onChange={event => setTransport(event.target.checked)} /><span>{t("Odvoz i dovoz tepiha")}</span></label>
    {selection && <p className="carpet-estimate" role="status">{t("Informativna procena")}: <strong><bdi>{carpetMoney(washingEstimate(selection), locale)}</bdi></strong></p>}
    <label>{t("Napomena (opciono)")}<textarea name="note" rows={4} maxLength={1600} placeholder={t("Broj i dimenzije tepiha, materijal, mrlje i željeni termin.")} /></label>
    <input className="carpet-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    <p className="carpet-small">{t("Konačnu cenu i termin potvrđuje tim. Ovo nije potvrđena rezervacija.")}</p>
    <p className="carpet-small">{t("Podatke iz zahteva koristimo za dogovor o usluzi. Pročitajte obaveštenje o privatnosti.")} <Link href="/privatnost">{t("Privatnost")}</Link></p>
    {error && <p role="alert" className="carpet-error">{error}</p>}
    {!ready && <p className="carpet-notice">{t("Za zakazivanje pozovite nas ili pošaljite email.")}</p>}
    <button className="carpet-button" type="submit" disabled={busy || !ready}>{t(busy ? "Slanje…" : "Pošaljite zahtev")}</button>
  </form>;
}
