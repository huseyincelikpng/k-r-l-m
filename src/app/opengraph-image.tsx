import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";

export const alt = `${brand.fullName} — ${brand.slogan.en}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Varsayılan Open Graph görseli — gerçek ürün fotoğrafları geldiğinde sayfa bazında değiştirilebilir. */
export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: brand.colors.ivory, color: brand.colors.carbon, padding: 72 }}>
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 12 }}>{brand.name}  ·  {brand.suffix}</div>
        <div style={{ display: "flex", fontSize: 92, lineHeight: 1.02, maxWidth: 900 }}>{brand.slogan.en}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#6B6A64" }}>
          <span>{brand.location}</span>
          <span style={{ display: "flex", width: 180, height: 8, background: brand.colors.amber }} />
        </div>
      </div>
    ),
    size,
  );
}
