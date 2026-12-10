"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { splitLocale } from "@/lib/i18n/routing";
import { Menu, X, ArrowRight } from "lucide-react";
import { Brand } from "./brand";
import { LanguageSwitcher } from "./language-switcher";
import Link from "./localized-link";
import { useTranslation } from "./locale-provider";

export function CarpetHeader() {
  const t = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const home = splitLocale(usePathname()).path === "/";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 48);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [home]);
  return <>
    <header className={`carpet-header${home ? " carpet-header-on-home" : ""}${home && !scrolled ? " carpet-header-over-hero" : ""}`}><div className="carpet-container carpet-header-inner">
      <Link href="/" className="wordmark" aria-label={t("casa practica — početna")}><Brand /></Link>
      <nav className="carpet-desktop-nav" aria-label={t("Glavna navigacija")}>
        <Link href="/usluge/pranje-tepiha">{t("Pranje tepiha")}</Link>
        <Link href="/#cenovnik">{t("Cenovnik")}</Link>
        <Link href="/kontakt">{t("Kontakt")}</Link>
      </nav>
      <div className="carpet-header-actions"><LanguageSwitcher />
        <Link href="/kontakt#zahtev" className="carpet-button carpet-header-book">{t("Zakažite pranje")}<ArrowRight size={16} aria-hidden="true" /></Link>
        <button className="carpet-menu-button" onClick={() => dialog.current?.showModal()} aria-label={t("Otvori meni")} aria-haspopup="dialog"><Menu size={24} /></button>
      </div>
    </div></header>
    <dialog ref={dialog} className="carpet-menu" aria-label={t("Glavna navigacija")} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="carpet-menu-top"><Brand /><button className="carpet-menu-button" onClick={() => dialog.current?.close()} aria-label={t("Zatvori meni")}><X size={24} /></button></div>
      <nav onClick={() => dialog.current?.close()}>{[["/", "Početna"], ["/usluge/pranje-tepiha", "Pranje tepiha"], ["/#cenovnik", "Cenovnik"], ["/#kako-funkcionise", "Kako funkcioniše"], ["/o-nama", "O nama"], ["/kontakt", "Kontakt"]].map(([href, label]) => <Link href={href} key={href}>{t(label)}</Link>)}</nav>
      <LanguageSwitcher />
    </dialog>
  </>;
}

export function CarpetFooter() {
  const t = useTranslation();
  return <footer className="carpet-footer"><div className="carpet-container">
    <div className="carpet-footer-top"><div><Link href="/" className="wordmark"><Brand /></Link><p>{t("Čist tepih. Prijatan dom.")}</p></div>
      <nav aria-label={t("Glavna navigacija")}>{[["/usluge/pranje-tepiha", "Pranje tepiha"], ["/#cenovnik", "Cenovnik"], ["/o-nama", "O nama"], ["/kontakt", "Kontakt"], ["/privatnost", "Privatnost"], ["/uslovi", "Uslovi korišćenja"]].map(([href, label]) => <Link key={href} href={href}>{t(label)}</Link>)}</nav>
    </div><div className="carpet-footer-bottom"><span>© {new Date().getFullYear()} casa practica</span><span>{t("Pranje tepiha u Beogradu")}</span></div>
  </div></footer>;
}
