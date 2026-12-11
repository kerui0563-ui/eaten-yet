/**
 * 区域。不选区域 = 全奥克兰（AUCKLAND 矩形）。
 * 选了区域 = 把搜索限制在该区中心 ± radiusKm 的矩形内。想加新区域，往下面加一行即可。
 */
export const AUCKLAND = {
  zh: "全奥克兰",
  en: "All Auckland",
  rectangle: {
    low: { latitude: -37.3, longitude: 174.45 },
    high: { latitude: -36.55, longitude: 175.05 },
  },
};

export const REGIONS = [
  { key: "central", zh: "中区", en: "Central" },
  { key: "north", zh: "北岸", en: "North Shore" },
  { key: "west", zh: "西区", en: "West" },
  { key: "east", zh: "东区", en: "East" },
  { key: "south", zh: "南区", en: "South" },
] as const;

type RegionKey = (typeof REGIONS)[number]["key"];

const a = (key: string, region: RegionKey, zh: string, en: string, lat: number, lng: number, radiusKm = 1.5) =>
  ({ key, region, zh, en, center: { lat, lng }, radiusKm }) as const;

export const AREAS = [
  a("cbd", "central", "市中心", "Auckland CBD", -36.8485, 174.7633, 1.4),
  a("ponsonby", "central", "庞森比", "Ponsonby", -36.8545, 174.7445, 1.2),
  a("grey-lynn", "central", "格雷林", "Grey Lynn", -36.86, 174.737, 1.2),
  a("kingsland", "central", "金斯兰", "Kingsland", -36.872, 174.745, 1.0),
  a("mt-eden", "central", "伊甸山", "Mt Eden", -36.8775, 174.7565, 1.3),
  a("newmarket", "central", "新市场", "Newmarket", -36.8697, 174.7781, 1.0),
  a("parnell", "central", "帕内尔", "Parnell", -36.855, 174.78, 1.0),
  a("remuera", "central", "雷姆拉", "Remuera", -36.878, 174.798, 1.5),
  a("epsom", "central", "艾普森", "Epsom", -36.889, 174.771, 1.3),
  a("dominion-rd", "central", "多米尼恩路", "Dominion Rd / Balmoral", -36.887, 174.746, 1.4),
  a("sandringham", "central", "桑德林汉姆", "Sandringham", -36.889, 174.736, 1.0),
  a("mt-albert", "central", "艾伯特山", "Mt Albert", -36.884, 174.72, 1.3),
  a("mt-roskill", "central", "罗斯基尔山", "Mt Roskill", -36.91, 174.74, 1.6),
  a("onehunga", "central", "奥尼洪加", "Onehunga", -36.923, 174.784, 1.4),
  a("ellerslie", "central", "埃勒斯利", "Ellerslie", -36.899, 174.808, 1.2),
  a("mission-bay", "central", "米申湾", "Mission Bay / St Heliers", -36.85, 174.845, 1.8),
  a("takapuna", "north", "塔卡普纳", "Takapuna", -36.788, 174.77, 1.5),
  a("devonport", "north", "德文港", "Devonport", -36.83, 174.796, 1.3),
  a("milford", "north", "米尔福德", "Milford", -36.77, 174.764, 1.2),
  a("northcote", "north", "诺斯科特", "Northcote / Birkenhead", -36.805, 174.745, 1.6),
  a("glenfield", "north", "格兰菲尔德", "Glenfield", -36.78, 174.722, 1.6),
  a("albany", "north", "奥尔巴尼", "Albany", -36.729, 174.699, 2.2),
  a("browns-bay", "north", "布朗斯湾", "Browns Bay", -36.716, 174.747, 1.6),
  a("orewa", "north", "奥雷瓦", "Orewa / Silverdale", -36.6, 174.69, 3.0),
  a("henderson", "west", "亨德森", "Henderson", -36.88, 174.63, 2.0),
  a("new-lynn", "west", "新林", "New Lynn", -36.908, 174.684, 1.6),
  a("te-atatu", "west", "蒂阿塔图", "Te Atatū", -36.845, 174.65, 1.6),
  a("westgate", "west", "西门", "Westgate / Massey", -36.817, 174.61, 2.0),
  a("panmure", "east", "潘缪尔", "Panmure", -36.9, 174.854, 1.4),
  a("pakuranga", "east", "帕库兰加", "Pakuranga", -36.91, 174.88, 1.6),
  a("howick", "east", "豪伊克", "Howick", -36.895, 174.93, 1.6),
  a("botany", "east", "博塔尼", "Botany", -36.932, 174.911, 2.0),
  a("sylvia-park", "south", "惠灵顿山", "Mt Wellington / Sylvia Park", -36.917, 174.841, 1.5),
  a("otahuhu", "south", "奥塔胡胡", "Ōtāhuhu", -36.945, 174.84, 1.4),
  a("mangere", "south", "芒格雷", "Māngere", -36.97, 174.8, 2.2),
  a("papatoetoe", "south", "帕帕托伊托伊", "Papatoetoe", -36.97, 174.84, 1.6),
  a("manukau", "south", "马努考", "Manukau", -36.993, 174.88, 2.0),
  a("papakura", "south", "帕帕库拉", "Papakura", -37.065, 174.944, 2.2),
  a("pukekohe", "south", "普克科希", "Pukekohe", -37.2, 174.9, 2.5),
];

export type Area = (typeof AREAS)[number];
export type AreaKey = string;

export const AREA_KEYS: AreaKey[] = AREAS.map((x) => x.key);

export function getArea(key: string | null | undefined): Area | undefined {
  return AREAS.find((x) => x.key === key);
}

/** 区域中心 + 半径 → Text Search 的 locationRestriction 矩形；不传则为全奥克兰 */
export function searchRectangle(area?: Area) {
  if (!area) return AUCKLAND.rectangle;
  const dLat = area.radiusKm / 111.32;
  const dLng = area.radiusKm / (111.32 * Math.cos((area.center.lat * Math.PI) / 180));
  return {
    low: { latitude: area.center.lat - dLat, longitude: area.center.lng - dLng },
    high: { latitude: area.center.lat + dLat, longitude: area.center.lng + dLng },
  };
}

/** 用实时返回的坐标推断餐厅所在区域（取最近的区域中心，超过 4 km 视为未知） */
export function nearestArea(loc?: { lat: number; lng: number }): AreaKey | null {
  if (!loc) return null;
  let best: { key: string; d: number } | null = null;
  for (const x of AREAS) {
    const dLat = (x.center.lat - loc.lat) * 111.32;
    const dLng = (x.center.lng - loc.lng) * 111.32 * Math.cos((loc.lat * Math.PI) / 180);
    const d = Math.hypot(dLat, dLng);
    if (!best || d < best.d) best = { key: x.key, d };
  }
  return best && best.d <= 4 ? best.key : null;
}
