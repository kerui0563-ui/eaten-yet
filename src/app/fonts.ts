import { Ma_Shan_Zheng, Noto_Serif, Noto_Serif_SC } from "next/font/google";

// Logo/标题毛笔字
export const brush = Ma_Shan_Zheng({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-ma-shan-zheng",
});

// 中文正文（CJK 字体较大，Google Fonts 会按 unicode-range 分片按需加载）
export const serifSC = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-noto-serif-sc",
});

// 英文正文
export const serif = Noto_Serif({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-serif",
});
