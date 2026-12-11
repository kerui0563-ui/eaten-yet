"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cuisineLabel } from "@/lib/cuisines";
import { googleMapsLink, priceLabel, tripadvisorLink } from "@/lib/format";
import { getDict, type Locale } from "@/lib/i18n";
import { getRestaurant, PlacesError } from "@/lib/places";
import type { RestaurantDetail } from "@/lib/types";
import { ErrorState } from "./ErrorState";
import { MapEmbed } from "./MapEmbed";
import { OpenStatus } from "./OpenStatus";
import { PhotoCarousel } from "./PhotoCarousel";
import { PoweredByGoogle } from "./PoweredByGoogle";
import { Rating } from "./Rating";
import { ReviewList } from "./ReviewList";
import { SignatureDishes } from "./SignatureDishes";
import { DetailSkeleton } from "./Skeletons";

type State =
  | { status: "loading" }
  | { status: "ok"; r: RestaurantDetail }
  | { status: "notFound" }
  | { status: "error"; noKey: boolean };

const isPlaceId = (id: string | null): id is string => !!id && /^[A-Za-z0-9_-]{10,}$/.test(id);

export function RestaurantView({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const id = useSearchParams().get("id");
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isPlaceId(id)) return setState({ status: "notFound" });
    let cancelled = false;
    setState({ status: "loading" });
    getRestaurant(id, locale)
      .then((r) => !cancelled && setState({ status: "ok", r }))
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof PlacesError && err.code === "NOT_FOUND") setState({ status: "notFound" });
        else setState({ status: "error", noKey: err instanceof PlacesError && err.code === "NO_KEY" });
      });
    return () => {
      cancelled = true;
    };
  }, [id, locale, attempt]);

  // 浏览器标签页标题
  useEffect(() => {
    if (state.status === "ok") document.title = `${state.r.name} · ${t.siteName}`;
  }, [state, t.siteName]);

  if (state.status === "loading") return <DetailSkeleton />;
  if (state.status === "notFound") return <ErrorState locale={locale} title={t.notFoundTitle} />;
  if (state.status === "error")
    return <ErrorState locale={locale} detail={state.noKey ? t.errorNoKey : undefined} onRetry={() => setAttempt((a) => a + 1)} />;

  const { r } = state;
  const price = priceLabel(r.priceLevel);
  const btn = "inline-flex items-center justify-center gap-2 px-4 py-3 border border-ink text-sm font-bold transition-colors";

  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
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

      {/* ── 招牌菜 ── */}
      <section className="mt-14">
        <h2 className="rule pt-3 flex items-baseline justify-between gap-4">
          <span className="font-brush text-4xl">{t.signatureDishes}</span>
          <span className="kicker text-muted">Signature dishes</span>
        </h2>
        <SignatureDishes placeId={r.id} locale={locale} />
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
