/**
 * 招牌菜：方案 A + B
 *   B（优先）：src/content/dishes.ts 中手动录入的编辑推荐；
 *   A（兜底）：用 Claude 分析本次实时获取的 Google 评论，提取提及最多、评价最好的 3–5 道菜。
 * AI 结果与评论一样不落库、不长期缓存，每次请求实时生成（详情页用 Suspense 流式加载，不阻塞首屏）。
 */
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { MANUAL_DISHES } from "@/content/dishes";
import { env } from "./env";
import type { Locale } from "./i18n";
import type { Review } from "./types";

export interface Dish {
  name: string;
  description?: string;
  image?: string;
  mentions?: number;
}

export type DishesResult =
  | { source: "manual"; dishes: Dish[] }
  | { source: "ai"; dishes: Dish[] }
  | { source: "none"; dishes: [] };

const DishSchema = z.object({
  dishes: z
    .array(
      z.object({
        name_original: z.string().describe("Dish name as written in the reviews"),
        name_zh: z.string().describe("Simplified Chinese name of the dish"),
        name_en: z.string().describe("English name of the dish"),
        mentions: z.number().int().describe("How many of the given reviews mention this dish"),
        why_zh: z.string().describe("One short sentence in Simplified Chinese on what reviewers liked"),
        why_en: z.string().describe("One short sentence in English on what reviewers liked"),
      }),
    )
    .describe("3-5 dishes, most-mentioned and best-reviewed first; empty if no specific dish is mentioned"),
});

const SYSTEM = `You extract signature dishes for a restaurant guide from customer reviews.
Only include specific dishes or drinks that reviewers actually name and speak positively about. Never invent dishes, never infer from the restaurant's cuisine, and skip generic words like "food", "lunch" or "coffee" unless a specific item is named.
Rank by number of positive mentions, then by how strongly reviewers praise it. Return at most 5 dishes; return an empty list if none qualify.
Write the "why" sentences in your own words; do not quote reviews.`;

let client: Anthropic | null = null;

async function extractWithAI(name: string, reviews: Review[], locale: Locale): Promise<Dish[]> {
  client ??= new Anthropic();
  const reviewText = reviews
    .filter((r) => r.text.trim())
    .map((r, i) => `<review index="${i + 1}" rating="${r.rating}">\n${r.text}\n</review>`)
    .join("\n");

  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    output_config: { effort: "low", format: betaZodOutputFormat(DishSchema) },
    // 被安全分类器拒答时由服务端自动切换到备用模型
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    messages: [{ role: "user", content: `Restaurant: ${name}\n\n<reviews>\n${reviewText}\n</reviews>` }],
  });

  if (response.stop_reason === "refusal" || !response.parsed_output) return [];
  return response.parsed_output.dishes.slice(0, 5).map((d) => ({
    name: locale === "zh" ? `${d.name_zh}${d.name_zh !== d.name_original ? ` · ${d.name_original}` : ""}` : d.name_en,
    description: locale === "zh" ? d.why_zh : d.why_en,
    mentions: d.mentions,
  }));
}

export async function getSignatureDishes(
  placeId: string,
  name: string,
  reviews: Review[],
  locale: Locale,
): Promise<DishesResult> {
  const manual = MANUAL_DISHES[placeId];
  if (manual?.length) {
    return {
      source: "manual",
      dishes: manual.map((d) => ({ name: d.name[locale], description: d.description?.[locale], image: d.image })),
    };
  }
  if (!env.aiEnabled || !reviews.length) return { source: "none", dishes: [] };
  try {
    const dishes = await extractWithAI(name, reviews, locale);
    return dishes.length ? { source: "ai", dishes } : { source: "none", dishes: [] };
  } catch (err) {
    // AI 失败不影响页面其余部分
    console.error("[dishes] AI extraction failed:", err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
    return { source: "none", dishes: [] };
  }
}
