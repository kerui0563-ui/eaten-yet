/**
 * 语言路由（Next.js 16 的 proxy，即以前的 middleware）：
 *   /            → /zh 或 /en
 *   /restaurant/x → /zh/restaurant/x 或 /en/restaurant/x
 * 优先级：用户手动选择过的 cookie > 浏览器 Accept-Language > 英文
 */
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, LOCALES, isLocale, localeFromAcceptLanguage } from "@/lib/i18n";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1];
  if (LOCALES.includes(first as (typeof LOCALES)[number])) return NextResponse.next();

  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookie) ? cookie : localeFromAcceptLanguage(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // 跳过 API、外链跳转（/go/…）、Next 内部资源和带扩展名的静态文件
  matcher: ["/((?!api/|go/|_next/|.*\\..*).*)"],
};
