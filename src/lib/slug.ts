/**
 * 餐厅网址：/restaurant/{名称}--{place_id}
 * 只有 place_id 能长期保存，所以把它编码进网址，详情页靠它实时向 Google 取数据。
 * 名称部分只为可读性和 SEO，不参与查找。名称会被压成单个连字符，所以第一个 "--" 就是分隔符。
 */
export function toSlug(name: string, placeId: string) {
  const base =
    name
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/g, "") || "restaurant";
  return `${base}--${placeId}`;
}

export function placeIdFromSlug(slug: string): string | null {
  const decoded = decodeURIComponent(slug);
  const i = decoded.indexOf("--");
  const id = i >= 0 ? decoded.slice(i + 2) : decoded;
  // Google place_id 只含字母、数字、- 和 _
  return /^[A-Za-z0-9_-]{10,}$/.test(id) ? id : null;
}
