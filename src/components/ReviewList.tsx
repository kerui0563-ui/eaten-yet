import { getDict, type Locale } from "@/lib/i18n";
import type { Review } from "@/lib/types";

/** Google 评论：原文显示，并附作者名（可点击到作者主页）与来源 */
export function ReviewList({ reviews, locale }: { reviews: Review[]; locale: Locale }) {
  const t = getDict(locale);
  if (!reviews.length) return <p className="text-muted">{t.noReviews}</p>;

  return (
    <ul className="divide-y divide-ink/15">
      {reviews.map((r) => (
        <li key={r.id} className="py-5">
          <div className="flex items-center gap-3">
            {r.author.photoUri ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.author.photoUri} alt="" width={36} height={36} loading="lazy" referrerPolicy="no-referrer"
                className="size-9 rounded-full grayscale" />
            ) : (
              <span className="size-9 rounded-full bg-stone grid place-items-center text-sm font-bold">
                {r.author.displayName.slice(0, 1)}
              </span>
            )}
            <div className="min-w-0">
              <p className="font-bold truncate">
                {r.author.uri ? (
                  <a href={r.author.uri} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">
                    {r.author.displayName}
                  </a>
                ) : (
                  r.author.displayName
                )}
              </p>
              <p className="text-xs text-muted">
                <span className="text-chili" aria-label={`${r.rating} / 5`}>
                  {"★".repeat(Math.round(r.rating))}
                  <span className="text-stone-dark">{"★".repeat(5 - Math.round(r.rating))}</span>
                </span>
                {" · "}
                {r.relativeTime}
                {" · "}
                {t.reviewFrom}
              </p>
            </div>
          </div>
          {r.text ? (
            <p lang={r.languageCode} className="mt-3 whitespace-pre-line leading-relaxed">
              {r.text}
            </p>
          ) : null}
          {r.flagContentUri ? (
            <a href={r.flagContentUri} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 inline-block text-xs text-muted hover:text-chili">
              {t.report}
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
