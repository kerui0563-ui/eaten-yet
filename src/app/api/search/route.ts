/**
 * POST /api/search —— 列表页的"加载更多"和"按距离"用。
 * body: { query: "cuisine=chinese&area=cbd…", tokens?: { chinese: "…" }, near?: { lat, lng } }
 * 用户位置放在 POST 正文里，不进网址、不记日志。
 */
import { NextResponse, type NextRequest } from "next/server";
import { CUISINE_KEYS } from "@/lib/cuisines";
import { env } from "@/lib/env";
import { parseFilters } from "@/lib/filters";
import { PlacesError, searchRestaurants, type Near, type PageTokens } from "@/lib/places";

const TOKEN_KEYS = new Set<string>([...CUISINE_KEYS, "_"]);

export async function POST(req: NextRequest) {
  // 只接受本站页面发起的请求，避免别人直接用你的 Google 额度
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: { query?: unknown; tokens?: unknown; near?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const filters = parseFilters(new URLSearchParams(typeof body.query === "string" ? body.query : ""), env.rankingMinVotes);

  let tokens: PageTokens | null = null;
  if (body.tokens && typeof body.tokens === "object") {
    tokens = Object.fromEntries(
      Object.entries(body.tokens as Record<string, unknown>).filter(
        ([k, v]) => TOKEN_KEYS.has(k) && typeof v === "string" && v.length < 4096,
      ),
    ) as PageTokens;
    if (!Object.keys(tokens).length) return NextResponse.json({ results: [], tokens: {} });
  }

  let near: Near = null;
  const n = body.near as { lat?: unknown; lng?: unknown } | undefined;
  if (n && typeof n.lat === "number" && typeof n.lng === "number" && Math.abs(n.lat) <= 90 && Math.abs(n.lng) <= 180) {
    near = { lat: n.lat, lng: n.lng };
  }

  try {
    const result = await searchRestaurants(filters, near, tokens);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[api/search]", err);
    const code = err instanceof PlacesError ? err.code : "UPSTREAM";
    return NextResponse.json({ error: code }, { status: code === "QUOTA" ? 429 : 502 });
  }
}
