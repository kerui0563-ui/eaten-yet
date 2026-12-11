import Link from "next/link";
import { getDict } from "@/lib/i18n";

// not-found 拿不到路由参数，这里中英双语同时显示
export default function NotFound() {
  const zh = getDict("zh");
  const en = getDict("en");
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-brush text-8xl" aria-hidden>
        404
      </p>
      <h1 className="mt-6 text-2xl font-bold">
        {zh.notFoundTitle}
        <span className="block text-lg font-normal mt-1">{en.notFoundTitle}</span>
      </h1>
      <p className="mt-3 text-muted">
        {zh.notFoundBody}
        <br />
        {en.notFoundBody}
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/zh" className="bg-ink text-paper px-5 py-2.5 hover:bg-chili">
          {zh.home}
        </Link>
        <Link href="/en" className="border border-ink px-5 py-2.5 hover:bg-paper">
          {en.home}
        </Link>
      </div>
    </div>
  );
}
