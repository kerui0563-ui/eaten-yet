import Link from "next/link";
import { asset } from "@/lib/config";
import { getDict, type Locale } from "@/lib/i18n";
import { LanguageSwitch } from "./LanguageSwitch";

export function Header({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-ink">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-4">
        <Link href={`/${locale}`} className="flex items-center" aria-label={`吃了吗您呐 Eaten Yet? — ${t.home}`}>
          {/* 手机端只显示人物头像图标；平板以上显示完整 Logo（人物 + 毛笔字 + EATEN YET?） */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/logo-mark.svg")} alt="" className="h-10 w-auto md:hidden" width={40} height={40} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/logo.svg")} alt="" className="hidden md:block h-11 w-auto" width={200} height={44} />
        </Link>
        <LanguageSwitch locale={locale} label={t.switchTo} ariaLabel={t.switchLabel} />
      </div>
    </header>
  );
}
