/**
 * GET /go/tripadvisor?name=Depot&ll=-36.8484,174.7622
 * 点击时才查询 Tripadvisor 官方 API，直接 302 到这家店自己的 Tripadvisor 页面。
 * 没配置 TRIPADVISOR_API_KEY 或找不到可靠匹配时，退回 Tripadvisor 站内搜索。
 */
import { NextResponse, type NextRequest } from "next/server";
import { tripadvisorSearchUrl } from "@/lib/format";
import { findTripadvisorUrl } from "@/lib/tripadvisor";

export async function GET(req: NextRequest) {
  const name = (req.nextUrl.searchParams.get("name") ?? "").trim().slice(0, 120);
  if (!name) return new NextResponse("Missing name", { status: 400 });

  let ll: { lat: number; lng: number } | undefined;
  const m = /^(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)$/.exec(req.nextUrl.searchParams.get("ll") ?? "");
  if (m) ll = { lat: Number(m[1]), lng: Number(m[2]) };

  let target = tripadvisorSearchUrl(name);
  try {
    target = (await findTripadvisorUrl(name, ll)) ?? target;
  } catch (err) {
    console.error("[go/tripadvisor]", err);
  }
  return NextResponse.redirect(target, { status: 302, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
