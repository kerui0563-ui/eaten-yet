/**
 * 招牌菜：src/content/dishes.ts 中按 place_id 手动录入的编辑推荐。
 * （静态网站没有服务器，无法保密调用 AI 的密钥，所以不再用 AI 从评论中提取。）
 */
import { MANUAL_DISHES } from "@/content/dishes";
import type { Locale } from "./i18n";

export interface Dish {
  name: string;
  description?: string;
  image?: string;
}

export function getSignatureDishes(placeId: string, locale: Locale): Dish[] {
  return (MANUAL_DISHES[placeId] ?? []).map((d) => ({
    name: d.name[locale],
    description: d.description?.[locale],
    image: d.image,
  }));
}
