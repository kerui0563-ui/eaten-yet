import type { Metadata } from "next";
import { Suspense } from "react";
import { ExplorerLoader } from "@/components/ExplorerLoader";
import { ListResultsSkeleton } from "@/components/Skeletons";
import { HREFLANG, LOCALES, getDict, isLocale, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    alternates: {
      canonical: `/${locale}/`,
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [HREFLANG[l], `/${l}/`])),
        "x-default": "/en/",
      },
    },
  };
}

// 静态页面：筛选条件在网址里，浏览器读取后实时向 Google 搜索全奥克兰
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);

  return (
    <>
      <section className="bg-paper border-b border-ink">
        <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
          <p className="kicker text-chili">Auckland · 奥克兰</p>
          <h1 className="font-brush text-5xl md:text-7xl leading-none mt-3">{t.heroTitle}</h1>
          <p className="mt-4 text-muted max-w-xl">{t.heroSub}</p>
        </div>
      </section>
      <Suspense fallback={<ListResultsSkeleton />}>
        <ExplorerLoader locale={locale} />
      </Suspense>
    </>
  );
}
