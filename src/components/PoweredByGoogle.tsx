/**
 * Google 数据署名。Google Maps Platform 要求在不显示 Google 地图的地方展示 Places 数据时注明来源。
 * 上线前建议换成 Google 官方提供的 "Google Maps" 署名图片（见 README「合规清单」）。
 */
export function PoweredByGoogle({ inverse = false, className = "" }: { inverse?: boolean; className?: string }) {
  return (
    <span
      translate="no"
      className={`inline-flex items-center gap-1.5 text-xs ${inverse ? "text-paper/80" : "text-muted"} ${className}`}
      style={{ fontFamily: "Roboto, Arial, sans-serif" }}
    >
      Powered by <span className={`font-medium ${inverse ? "text-paper" : "text-ink"}`}>Google</span>
    </span>
  );
}
