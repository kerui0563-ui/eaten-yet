import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { Rating } from "@/components/Rating";
import { OpenStatus } from "@/components/OpenStatus";
import { SignatureDishes } from "@/components/SignatureDishes";
import { ReviewList } from "@/components/ReviewList";
import { MapEmbed } from "@/components/MapEmbed";
import { PoweredByGoogle } from "@/components/PoweredByGoogle";
import { DishesSkeleton } from "@/components/Skeletons";
import { cuisineLabel, CUISINES } from "@/lib/cuisines";
import { googleMapsLink, priceLabel, tripadvisorLink } from "@/lib/format";
import { HREFLANG, LOCALES, getDict, isLocale, type Locale } from "@/lib/i18n";
import { getRestaurant, PlacesError } from "@/lib/places";
import { placeIdFromSlug } from "@/lib/slug";
import type { RestaurantDetail } from "@/lib/types";

export const dynamic = "force-dynamic";

async function load(slug: string, locale: Locale): Promise<RestaurantDetail> {
  const id = placeIdFromSlug(slug);
  if (!id) notFound();
  try {
    return await getRestaurant(id, locale);
  } catch (err) {
    // Google 对无效/已删除的 place_id 返回 400 或 404
    if (err instanceof PlacesError && (err.code === "NOT_FOUND" || err.status === 400)) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: PageProps<"/[locale]/restaurant/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  let r: RestaurantDetail;
  try {
    r = await load(slug, locale);
  } catch {
    return { title: t.errorTitle };
  }
  const cuisine = r.cuisines.map(cuisineLabel).join(" / ");
  const rating = r.rating != null ? `${r.rating.toFixed(1)}★ · ${t.reviews(String(r.userRatingCount))}` : t.noRating;
  const description =
    locale === "zh"
      ? `${r.name}：${cuisine}，${rating}。地址：${r.address}。查看招牌菜、营业时间与最新 Google 评论。`
      : `${r.name} — ${cuisine}, ${rating}. ${r.address}. Signature dishes, opening hours and the latest Google reviews.`;
  return {
    title: r.name,
    description,
    alternates: {
      canonical: `/${locale}/restaurant/${r.slug}`,
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [HREFLANG[l], `/${l}/restaurant/${r.slug}`])),
        "x-default": `/en/restaurant/${r.slug}`,
      },
    },
    openGraph: { title: r.name, description, type: "website" },
  };
}

export default async function RestaurantPage({ params }: PageProps<"/[locale]/restaurant/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const r = await load(slug, locale);
  const price = priceLabel(r.priceLevel);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: r.name,
    address: r.address,
    telephone: r.internationalPhone,
    url: r.websiteUri,
    servesCuisine: r.cuisines.map((c) => CUISINES.find((x) => x.key === c)!.en),
    priceRange: price ?? undefined,
    geo: r.location ? { "@type": "GeoCoordinates", latitude: r.location.lat, longitude: r.location.lng } : undefined,
  };

  const btn = "inline-flex items-center justify-center gap-2 px-4 py-3 border border-ink text-sm font-bold transition-colors";

  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href={`/${locale}`} className="text-sm hover:text-chili">
        {t.back}
      </Link>

      {/* ── 顶部：照片 + 基本信息 ── */}
      <div className="mt-6 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <PhotoCarousel photos={r.photos} name={r.name} locale={locale} />

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {r.cuisines.map((c) => (
              <span key={c} className="kicker border border-ink/40 px-1.5 py-0.5">
                {cuisineLabel(c)}
              </span>
            ))}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold leading-tight">{r.name}</h1>
          <Rating rating={r.rating} count={r.userRatingCount} locale={locale} size="lg" />
          {r.editorialSummary ? <p className="text-muted italic">{r.editorialSummary}</p> : null}

          <dl className="text-sm divide-y divide-ink/15 border-y border-ink">
            <div className="py-2.5 grid grid-cols-[5.5rem_1fr] gap-2">
              <dt className="kicker text-muted pt-0.5">{t.address}</dt>
              <dd>
                {r.address}
                {r.area ? <span className="text-muted"> · {r.area}</span> : null}
                {price ? <span className="ml-2 font-bold">{price}</span> : null}
              </dd>
            </div>
            {r.phone ? (
              <div className="py-2.5 grid grid-cols-[5.5rem_1fr] gap-2">
                <dt className="kicker text-muted pt-0.5">{t.phone}</dt>
                <dd>
                  <a href={`tel:${r.internationalPhone ?? r.phone}`} className="underline underline-offset-4 hover:text-chili">
                    {r.phone}
                  </a>
                </dd>
              </div>
            ) : null}
            <div className="py-2.5 grid grid-cols-[5.5rem_1fr] gap-2">
              <dt className="kicker text-muted pt-0.5">{t.hours}</dt>
              <dd>
                <OpenStatus openNow={r.openNow} locale={locale} />
                {r.weekdayDescriptions.length ? (
                  <ul className="mt-1.5 space-y-0.5 text-muted">
                    {r.weekdayDescriptions.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                ) : null}
              </dd>
            </div>
          </dl>

          <div className="grid gap-2 sm:grid-cols-2">
            {r.websiteUri ? (
              <a href={r.websiteUri} target="_blank" rel="noopener noreferrer" className={`${btn} bg-ink text-paper hover:bg-chili hover:border-chili`}>
                {t.visitWebsite} ↗
              </a>
            ) : (
              <span className={`${btn} border-ink/30 text-muted cursor-not-allowed`} aria-disabled="true">
                {t.noWebsite}
              </span>
            )}
            <a href={googleMapsLink(r)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-paper hover:bg-stone`}>
              {t.viewOnGoogle}
            </a>
            <a href={tripadvisorLink(r)} target="_blank" rel="noopener noreferrer nofollow" className={`${btn} bg-paper hover:bg-stone`}>
              {t.viewOnTripadvisor}
            </a>
            <a href={r.directionsUri} target="_blank" rel="noopener noreferrer" className={`${btn} bg-paper hover:bg-stone`}>
              {t.directions} →
            </a>
          </div>
          <PoweredByGoogle />
        </div>
      </div>

      {/* ── 招牌菜：AI 分析较慢，流式加载，不阻塞首屏 ── */}
      <section className="mt-14">
        <h2 className="rule pt-3 flex items-baseline justify-between gap-4">
          <span className="font-brush text-4xl">{t.signatureDishes}</span>
          <span className="kicker text-muted">Signature dishes</span>
        </h2>
        <Suspense fallback={<DishesSkeleton />}>
          <SignatureDishes placeId={r.id} name={r.name} reviews={r.reviews} locale={locale} />
        </Suspense>
      </section>

      {/* ── 评论 + 地图 ── */}
      <div className="mt-14 grid gap-10 lg:grid-cols-[3fr_2fr]">
        <section>
          <h2 className="rule pt-3 mb-4 flex items-baseline justify-between gap-4">
            <span className="text-2xl font-bold">{t.latestReviews}</span>
            <PoweredByGoogle />
          </h2>
          <ReviewList reviews={r.reviews} locale={locale} />
          {r.reviewsUri ? (
            <a href={r.reviewsUri} target="_blank" rel="noopener noreferrer" className="inline-block mt-6 font-bold underline underline-offset-4 hover:text-chili">
              {t.allReviewsOnGoogle}
            </a>
          ) : null}
        </section>
        <section>
          <h2 className="rule pt-3 mb-4 text-2xl font-bold">{t.location}</h2>
          <MapEmbed placeId={r.id} name={r.name} locale={locale} />
        </section>
      </div>
    </article>
  );
}
