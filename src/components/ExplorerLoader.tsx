"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { config } from "@/lib/config";
import { parseFilters, searchKey } from "@/lib/filters";
import type { Locale } from "@/lib/i18n";
import { RestaurantExplorer } from "./RestaurantExplorer";

/** 从网址读取筛选条件；搜索条件变了就重新挂载列表，丢掉旧结果和翻页令牌 */
export function ExplorerLoader({ locale }: { locale: Locale }) {
  const params = useSearchParams();
  const filters = useMemo(() => parseFilters(new URLSearchParams(params.toString()), config.rankingMinVotes), [params]);
  return (
    <RestaurantExplorer
      key={searchKey(filters)}
      locale={locale}
      initialFilters={filters}
      defaultM={config.rankingMinVotes}
    />
  );
}
