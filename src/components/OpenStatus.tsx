import { getDict, type Locale } from "@/lib/i18n";

export function OpenStatus({ openNow, locale }: { openNow: boolean | null; locale: Locale }) {
  const t = getDict(locale);
  if (openNow == null) return <span className="text-muted">{t.hoursUnknown}</span>;
  return (
    <span className={`inline-flex items-center gap-1.5 ${openNow ? "text-ink font-bold" : "text-muted"}`}>
      <span className={`size-2 rounded-full ${openNow ? "bg-ink" : "border border-muted"}`} aria-hidden />
      {openNow ? t.openNow : t.closed}
    </span>
  );
}
