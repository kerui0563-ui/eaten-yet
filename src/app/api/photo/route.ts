/**
 * 照片代理：/api/photo?name=places/{id}/photos/{photoId}&w=800
 * 服务端带上 API Key 向 Google 换取临时的 photoUri（googleusercontent 地址，不含 Key），再 302 跳转过去。
 * 浏览器永远看不到 API Key；照片本身不经过、也不存在我们的服务器上。
 */
import { NextResponse, type NextRequest } from "next/server";
import { getPhotoUri, PlacesError } from "@/lib/places";

const NAME_RE = /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/;

export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get("name") ?? "";
  const w = Number.parseInt(req.nextUrl.searchParams.get("w") ?? "800", 10);
  if (!NAME_RE.test(name)) return new NextResponse("Bad photo name", { status: 400 });
  const width = Math.min(1600, Math.max(100, Number.isFinite(w) ? w : 800));

  try {
    const uri = await getPhotoUri(name, width);
    return NextResponse.redirect(uri, { status: 302, headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const status = err instanceof PlacesError && err.status === 404 ? 404 : 502;
    return new NextResponse("Photo unavailable", { status, headers: { "Cache-Control": "no-store" } });
  }
}
