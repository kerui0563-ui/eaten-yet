import Link from "next/link";
import { getArea } from "@/lib/areas";
import { cuisineLabel } from "@/lib/cuisines";
import { formatDistance, googleMapsLink, photoSrc, priceLabel, tripadvisorLink } from "@/lib/format";
import { getDict, type Locale } from "@/lib/i18n";
import type { RankedRestaurant } from "@/lib/ranking";
import { Rating } from "./Rating";
import { OpenStatus } from "./OpenStatus";

export function RestaurantCard({ r, locale, rank }: { r: RankedRestaurant; locale: Locale; rank?: number }) {
  const t = getDict(locale);
  const area = getArea(r.area);
  const price = priceLabel(r.priceLevel);
  const author = r.photo?.authors[0];

  return (
    <article className="group h-full bg-paper border border-ink flex flex-col transition-shadow hover:shadow-[6px_6px_0_0_#111]">
      <Link href={`/${locale}/restaurant/?id=${encodeURIComponent(r.id)}`} className="flex flex-col flex-1">
        <div className="relative aspect-[4/3] overflow-hidden bg-stone border-b border-ink">
          {r.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoSrc(r.photo, 640)}
              alt={r.name}
              loading="lazy"
              decoding="async"
              className="size-full object-cover grayscale-[35%] group-hover:grayscale-0 transition duration-500"
            />
          ) : (
            <div className="size-full grid place-items-center font-brush text-4xl text-muted">吃</div>
          )}
          {rank ? (
            <span className="absolute top-0 left-0 bg-ink text-paper px-2.5 py-1 text-sm font-bold tabular-nums">
              No.{rank}
            </span>
          ) : null}
          {author ? (
            <span className="absolute bottom-0 right-0 bg-ink/60 text-paper text-[10px] px-1.5 py-0.5 max-w-full truncate">
              {t.photoBy}
              {author.displayName}
            </span>
          ) : null}
        </div>

        <div className="p-4 flex flex-col gap-2 flex-1">
          <div className="flex flex-wrap gap-1.5">
            {r.cuisines.map((c) => (
              <span key={c} className="kicker border border-ink/40 px-1.5 py-0.5 !tracking-wider">
                {cuisineLabel(c)}
              </span>
            ))}
          </div>
          <h2 className="text-xl font-bold leading-snug group-hover:underline underline-offset-4 decoration-1">
            {r.name}
          </h2>
          <Rating rating={r.rating} count={r.userRatingCount} locale={locale} />
          <div className="mt-auto pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            {area ? <span>{locale === "zh" ? area.zh : area.en}</span> : null}
            {price ? <span className="text-ink">{price}</span> : null}
            {r.distanceKm != null ? <span>{formatDistance(r.distanceKm, locale)}</span> : null}
            <OpenStatus openNow={r.openNow} locale={locale} />
          </div>
        </div>
      </Link>
      {/* 外部链接放在卡片主链接之外，避免 <a> 嵌套 */}
      <div className="grid grid-cols-2 border-t border-ink text-xs font-bold">
        <a href={googleMapsLink(r)} target="_blank" rel="noopener noreferrer"
          className="px-3 py-2.5 text-center hover:bg-ink hover:text-paper transition-colors">
          {t.googleMapsShort} ↗
        </a>
        <a href={tripadvisorLink(r)} target="_blank" rel="noopener noreferrer nofollow"
          className="px-3 py-2.5 text-center border-l border-ink hover:bg-ink hover:text-paper transition-colors">
          {t.tripadvisorShort} ↗
        </a>
      </div>
    </article>
  );
}
