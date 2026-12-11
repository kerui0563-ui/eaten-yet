import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { brush, serif, serifSC } from "../fonts";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HREFLANG, LOCALES, getDict, isLocale } from "@/lib/i18n";
import { asset, config } from "@/lib/config";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return {
    metadataBase: new URL(config.siteUrl),
    title: { default: `${t.siteName} · ${t.tagline}`, template: `%s · ${t.siteName}` },
    description: t.heroSub,
    icons: { icon: asset("/brand/logo-mark.svg") },
    openGraph: { siteName: "吃了吗您呐 Eaten Yet?", locale: locale === "zh" ? "zh_CN" : "en_NZ", type: "website" },
  };
}

export const viewport: Viewport = { themeColor: "#111111" };

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={HREFLANG[locale]} className={`${brush.variable} ${serif.variable} ${serifSC.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <Header locale={locale} />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
