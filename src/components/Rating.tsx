import { formatCount } from "@/lib/format";
import { getDict, type Locale } from "@/lib/i18n";

/** 4.6 ★ · 1,280 条评价 —— 星级是页面上唯一用强调色的信息 */
export function Rating({
  rating,
  count,
  locale,
  size = "md",
}: {
  rating: number | null;
  count: number;
  locale: Locale;
  size?: "md" | "lg";
}) {
  const t = getDict(locale);
  if (rating == null) return <p className="text-sm text-muted">{t.noRating}</p>;
  const big = size === "lg";
  return (
    <p className={`flex items-baseline gap-1.5 ${big ? "text-lg" : "text-sm"}`}>
      <span className={`font-bold tabular-nums text-chili ${big ? "text-3xl" : "text-base"}`}>
        {rating.toFixed(1)}
      </span>
      <span className="text-chili" aria-hidden>
        ★
      </span>
      <span className="sr-only">/ 5</span>
      <span className="text-muted">· {t.reviews(formatCount(count, locale))}</span>
    </p>
  );
}
