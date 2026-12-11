import Link from "next/link";
import { getDict, type Locale } from "@/lib/i18n";

export function ErrorState({
  locale,
  title,
  detail,
  onRetry,
}: {
  locale: Locale;
  title?: string;
  detail?: string;
  onRetry?: () => void;
}) {
  const t = getDict(locale);
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-brush text-7xl" aria-hidden>
        空碗
      </p>
      <h1 className="mt-6 text-2xl font-bold">{title ?? t.errorTitle}</h1>
      <p className="mt-3 text-muted">{t.errorBody}</p>
      {detail ? <p className="mt-2 text-sm text-chili">{detail}</p> : null}
      <div className="mt-8 flex justify-center gap-3">
        {onRetry ? (
          <button type="button" onClick={onRetry} className="bg-ink text-paper px-5 py-2.5 cursor-pointer hover:bg-chili">
            {t.retry}
          </button>
        ) : (
          <a href="" className="bg-ink text-paper px-5 py-2.5 hover:bg-chili">
            {t.retry}
          </a>
        )}
        <Link href={`/${locale}`} className="border border-ink px-5 py-2.5 hover:bg-paper">
          {t.home}
        </Link>
      </div>
    </div>
  );
}
