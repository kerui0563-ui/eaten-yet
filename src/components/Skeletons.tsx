export function CardSkeleton() {
  return (
    <div className="bg-paper border border-ink/30" aria-hidden>
      <div className="aspect-[4/3] skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-24 skeleton" />
        <div className="h-6 w-3/4 skeleton" />
        <div className="h-4 w-1/2 skeleton" />
        <div className="h-4 w-2/3 skeleton" />
      </div>
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading">
      <div className="bg-paper border-b border-ink">
        <div className="mx-auto max-w-6xl px-4 py-10 md:py-14 space-y-4">
          <div className="h-3 w-32 skeleton" />
          <div className="h-14 md:h-20 w-2/3 skeleton" />
          <div className="h-4 w-1/2 skeleton" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-6 space-y-4">
        <div className="h-11 skeleton" />
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-9 w-24 shrink-0 skeleton" />
          ))}
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 pt-6">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i}>
              <CardSkeleton />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** 只有筛选栏 + 卡片（页头已渲染时用） */
export function ListResultsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className="mx-auto max-w-6xl px-4 py-6 space-y-4">
      <div className="h-11 skeleton" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-9 w-24 shrink-0 skeleton" />
        ))}
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 pt-6">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i}>
            <CardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className="mx-auto max-w-6xl px-4 py-8">
      <div className="h-4 w-24 skeleton" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div className="aspect-[4/3] skeleton" />
        <div className="space-y-4">
          <div className="h-4 w-32 skeleton" />
          <div className="h-10 w-3/4 skeleton" />
          <div className="h-6 w-1/2 skeleton" />
          <div className="h-20 skeleton" />
          <div className="h-11 skeleton" />
          <div className="h-11 skeleton" />
        </div>
      </div>
      <DishesSkeleton />
    </div>
  );
}

export function DishesSkeleton() {
  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="bg-paper border border-ink/30 p-4 space-y-3">
          <div className="h-5 w-1/2 skeleton" />
          <div className="h-4 w-full skeleton" />
          <div className="h-4 w-2/3 skeleton" />
        </div>
      ))}
    </div>
  );
}
