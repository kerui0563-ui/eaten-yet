import { Suspense } from "react";
import { RestaurantView } from "@/components/RestaurantView";
import { DetailSkeleton } from "@/components/Skeletons";
import type { Locale } from "@/lib/i18n";

/** 餐厅详情：/zh/restaurant/?id={place_id}。静态页面，浏览器按 place_id 实时向 Google 取数据。 */
export default async function RestaurantPage({ params }: PageProps<"/[locale]/restaurant">) {
  const locale = (await params).locale as Locale;
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <RestaurantView locale={locale} />
    </Suspense>
  );
}
