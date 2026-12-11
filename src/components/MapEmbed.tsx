import { env } from "@/lib/env";
import { googleLanguage } from "@/lib/places";
import { getDict, type Locale } from "@/lib/i18n";

/**
 * Maps Embed API（免费，无调用次数费用）。iframe 地址里必然带 Key，
 * 所以使用单独的 GOOGLE_MAPS_EMBED_KEY，只启用 Maps Embed API 并限制 HTTP referrer。
 */
export function MapEmbed({ placeId, name, locale }: { placeId: string; name: string; locale: Locale }) {
  const t = getDict(locale);
  if (!env.embedKey) {
    return (
      <div className="aspect-square bg-paper border border-ink grid place-items-center p-6 text-center text-muted text-sm">
        {t.viewOnGoogle}
      </div>
    );
  }
  const src = `https://www.google.com/maps/embed/v1/place?key=${env.embedKey}&q=place_id:${placeId}&language=${googleLanguage(locale)}&region=NZ`;
  return (
    <iframe
      title={`${t.location}: ${name}`}
      src={src}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      className="w-full aspect-square border border-ink grayscale-[60%]"
    />
  );
}
