"use client";

import { usePathname, useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n";

/** 中 / EN 切换：写入 cookie 记住选择，并跳到另一语言的同一页面 */
export function LanguageSwitch({ locale, label, ariaLabel }: { locale: Locale; label: string; ariaLabel: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const target: Locale = locale === "zh" ? "en" : "zh";

  function switchLocale() {
    document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
    const rest = pathname.replace(/^\/(zh|en)(?=\/|$)/, "");
    router.push(`/${target}${rest}${window.location.search}`);
  }

  return (
    <div className="flex items-center text-sm border border-ink" role="group" aria-label="Language">
      <span className="px-3 py-1.5 bg-ink text-paper select-none" aria-current="true">
        {locale === "zh" ? "中" : "EN"}
      </span>
      <button
        type="button"
        onClick={switchLocale}
        aria-label={ariaLabel}
        lang={target === "zh" ? "zh-Hans" : "en"}
        className="px-3 py-1.5 hover:bg-stone transition-colors cursor-pointer"
      >
        {label}
      </button>
    </div>
  );
}
