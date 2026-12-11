import { getSignatureDishes } from "@/lib/dishes";
import { getDict, type Locale } from "@/lib/i18n";
import type { Review } from "@/lib/types";

export async function SignatureDishes({
  placeId,
  name,
  reviews,
  locale,
}: {
  placeId: string;
  name: string;
  reviews: Review[];
  locale: Locale;
}) {
  const t = getDict(locale);
  const result = await getSignatureDishes(placeId, name, reviews, locale);

  if (result.source === "none") return <p className="mt-4 text-muted">{t.dishesEmpty}</p>;

  return (
    <>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {result.dishes.map((d, i) => (
          <li key={d.name} className="bg-paper border border-ink flex flex-col">
            {d.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={d.image} alt={d.name} loading="lazy" className="aspect-[3/2] object-cover border-b border-ink" />
            ) : null}
            <div className="p-4 flex gap-3">
              <span className="font-brush text-3xl leading-none text-chili tabular-nums">{i + 1}</span>
              <div>
                <h3 className="font-bold text-lg leading-snug">{d.name}</h3>
                {d.description ? <p className="mt-1 text-sm text-muted">{d.description}</p> : null}
                {d.mentions ? <p className="mt-2 kicker text-muted">{t.mentions(d.mentions)}</p> : null}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-muted">{result.source === "ai" ? t.dishesSourceAi : t.dishesSourceManual}</p>
    </>
  );
}
