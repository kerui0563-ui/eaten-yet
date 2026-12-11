import { config } from "@/lib/config";
import { googleLanguage } from "@/lib/places";
import { getDict, type Locale } from "@/lib/i18n";

/** Maps Embed API（免费，无调用次数费用）。用同一个按网站地址限制的浏览器 Key。 */
export function MapEmbed({ placeId, name, locale }: { placeId: string; name: string; locale: Locale }) {
  const t = getDict(locale);
  if (!config.mapsKey) {
    return (
      <div className="aspect-square bg-paper border border-ink grid place-items-center p-6 text-center text-muted text-sm">
        {t.viewOnGoogle}
      </div>
    );
  }
  const src = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(config.mapsKey)}&q=place_id:${placeId}&language=${googleLanguage(locale)}&region=NZ`;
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
