import { asset } from "@/lib/config";
import { getDict, type Locale } from "@/lib/i18n";
import { PoweredByGoogle } from "./PoweredByGoogle";

export function Footer({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  return (
    <footer className="bg-ink text-paper mt-16">
      <div className="mx-auto max-w-6xl px-4 py-10 grid gap-6 md:grid-cols-[auto_1fr_auto] md:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/brand/logo-inverse.svg")} alt="吃了吗您呐 Eaten Yet?" className="h-12 w-auto" width={220} height={48} />
        <p className="text-sm text-paper/70 max-w-prose">{t.footerNote}</p>
        <PoweredByGoogle inverse />
      </div>
    </footer>
  );
}
