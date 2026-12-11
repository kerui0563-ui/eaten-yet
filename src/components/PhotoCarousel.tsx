"use client";

import { useRef, useState } from "react";
import { photoSrc } from "@/lib/format";
import { getDict, type Locale } from "@/lib/i18n";
import type { PhotoRef } from "@/lib/types";

/** 原生 scroll-snap 轮播：手机可滑动，电脑用左右按钮；每张照片显示 Google 要求的作者署名 */
export function PhotoCarousel({ photos, name, locale }: { photos: PhotoRef[]; name: string; locale: Locale }) {
  const t = getDict(locale);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  if (!photos.length) {
    return <div className="aspect-[4/3] bg-stone border border-ink grid place-items-center font-brush text-6xl text-muted">吃</div>;
  }

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + photos.length) % photos.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative border border-ink bg-ink" aria-roledescription="carousel" aria-label={name}>
      <div
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar aspect-[4/3]"
      >
        {photos.map((p, i) => (
          <figure key={p.name} className="relative w-full h-full shrink-0 snap-center" aria-label={`${i + 1} / ${photos.length}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc(p, 1200)}
              alt={`${name} — ${i + 1}`}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              className="size-full object-cover"
            />
            {p.authors.length ? (
              <figcaption className="absolute bottom-0 left-0 bg-ink/70 text-paper text-[11px] px-2 py-1">
                {t.photoBy}
                {p.authors.map((a, j) => (
                  <span key={j}>
                    {j > 0 ? ", " : null}
                    {a.uri ? (
                      <a href={a.uri} target="_blank" rel="noopener noreferrer" className="underline">
                        {a.displayName}
                      </a>
                    ) : (
                      a.displayName
                    )}
                  </span>
                ))}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {photos.length > 1 ? (
        <>
          <button type="button" onClick={() => go(index - 1)} aria-label={t.prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-paper/90 hover:bg-paper border border-ink size-10 grid place-items-center cursor-pointer">
            ←
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label={t.next}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-paper/90 hover:bg-paper border border-ink size-10 grid place-items-center cursor-pointer">
            →
          </button>
          <span className="absolute top-0 right-0 bg-ink text-paper text-xs px-2 py-1 tabular-nums">
            {index + 1} / {photos.length}
          </span>
        </>
      ) : null}
    </div>
  );
}
