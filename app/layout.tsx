import { carpetOnly } from "@/lib/public-offer";
import { CarpetHeader, CarpetFooter } from "@/components/carpet-navigation";
import "./carpet.css";
import { businessDetails } from "@/lib/business";
import { BusinessProvider } from "@/components/business-contact";
import { dictionary, publicDictionary } from "@/lib/i18n";
import { headers } from "next/headers";
import { getLocale, getTranslator } from "@/lib/i18n/server";
import { languageTags } from "@/lib/i18n/routing";
import { publicPageMetadata } from "@/lib/seo";
import { LocaleProvider } from "@/components/locale-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { growthReady } from "@/lib/data";
export async function generateMetadata() {
  return publicPageMetadata(
    await getLocale(),
    (await headers()).get("x-site-path") || "/",
  );
}
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const t = await getTranslator();
  const path = (await headers()).get("x-site-path") || "/";
  const privatePage = /^\/(nalog|admin|prijava|registracija|auth)(\/|$)/.test(path);
  return (
    <html lang={languageTags[locale]} dir={locale === "ar" ? "rtl" : "ltr"} data-scroll-behavior="smooth">
      <body>
        <LocaleProvider locale={locale} messages={privatePage ? dictionary(locale) : publicDictionary(locale)}>
          <BusinessProvider value={businessDetails()}>
            <SmoothScroll />
            <a href="#main" className="skip-link">
              {t("Pređi na sadržaj")}
            </a>
            {carpetOnly ? <CarpetHeader /> : <Header />}
            <main id="main">{children}</main>
            {carpetOnly ? <CarpetFooter /> : <Footer />}
            <AnalyticsConsent ready={await growthReady()} />
          </BusinessProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
