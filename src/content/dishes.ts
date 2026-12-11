/**
 * 方案 B：手动录入的招牌菜（编辑推荐）。以 place_id 为键——place_id 是唯一允许长期保存的 Google 数据。
 * 有手动数据的餐厅优先显示这里的内容，不再调用 AI。
 * 图片放在 public/dishes/ 下，用你自己拍摄或有授权的照片（不要用从 Google 下载的照片）。
 *
 * 示例：
 * "ChIJxxxxxxxxxxxxxxxxxxxx": [
 *   {
 *     name: { zh: "小笼包", en: "Xiao long bao" },
 *     description: { zh: "皮薄汤多，每笼 8 只。", en: "Thin-skinned soup dumplings, 8 per basket." },
 *     image: "/dishes/xiaolongbao.jpg",
 *   },
 * ],
 */
export interface ManualDish {
  name: { zh: string; en: string };
  description?: { zh: string; en: string };
  image?: string;
}

export const MANUAL_DISHES: Record<string, ManualDish[]> = {};
