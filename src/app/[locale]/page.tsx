import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RestaurantExplorer } from "@/components/RestaurantExplorer";
import { ErrorState } from "@/components/ErrorState";
import { searchRestaurants, PlacesError, type SearchResult } from "@/lib/places";
import { parseFilters, searchKey } from "@/lib/filters";
import { env } from "@/lib/env";
import { HREFLANG, LOCALES, getDict, isLocale } from "@/lib/i18n";

// 列表页每次请求服务端渲染：按网址里的筛选条件实时向 Google 搜索全奥克兰
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [HREFLANG[l], `/${l}`])),
        "x-default": "/en",
      },
    },
  };
}

export default async function HomePage({ params, searchParams }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const filters = parseFilters(await searchParams, env.rankingMinVotes);

  let initial: SearchResult;
  try {
    initial = await searchRestaurants(filters);
  } catch (err) {
    console.error("[home] search failed", err);
    const noKey = err instanceof PlacesError && err.code === "NO_KEY";
    return <ErrorState locale={locale} detail={noKey ? t.errorNoKey : undefined} />;
  }

  return (
    <>
      <section className="bg-paper border-b border-ink">
        <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
          <p className="kicker text-chili">Auckland · 奥克兰</p>
          <h1 className="font-brush text-5xl md:text-7xl leading-none mt-3">{t.heroTitle}</h1>
          <p className="mt-4 text-muted max-w-xl">{t.heroSub}</p>
        </div>
      </section>
      {/* 搜索条件变了就重新挂载，丢掉旧结果和翻页令牌 */}
      <RestaurantExplorer
        key={searchKey(filters)}
        locale={locale}
        initial={initial}
        initialFilters={filters}
        defaultM={env.rankingMinVotes}
      />
    </>
  );
}
