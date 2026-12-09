import type { Dimensions } from "@/lib/types";

/**
 * Ölçülü SVG diyagramı: objenin önden ve yandan siluetini mm ölçüleriyle,
 * 297 mm'lik A4 kitap referansının yanında gösterir. Ölçek otomatik hesaplanır.
 */
export function ScaleDiagram({ dims, name }: { dims: Dimensions; name: string }) {
  const W = 640;
  const H = 360;
  const floor = 300;
  const ref = { w: 210, h: 297 }; // A4 dikey
  const maxH = Math.max(dims.height_mm, ref.h);
  const totalW = dims.width_mm + dims.depth_mm + ref.w + 160;
  const s = Math.min((floor - 50) / maxH, (W - 80) / totalW);
  const fx = 40;
  const fw = dims.width_mm * s;
  const fh = dims.height_mm * s;
  const sx = fx + fw + 50;
  const sw = dims.depth_mm * s;
  const rx = sx + sw + 60;
  const rw = ref.w * s;
  const rh = ref.h * s;
  const tick = 6;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="scale-title scale-desc" xmlns="http://www.w3.org/2000/svg">
      <title id="scale-title">{`${name} ölçü diyagramı`}</title>
      <desc id="scale-desc">{`Genişlik ${dims.width_mm} mm, yükseklik ${dims.height_mm} mm, derinlik ${dims.depth_mm} mm. Referans: A4 kitap (210 × 297 mm).`}</desc>
      <g fontFamily="var(--font-mono), monospace" fontSize="11" fill="#20211F">
        <line x1="20" y1={floor} x2={W - 20} y2={floor} stroke="#20211F" strokeOpacity="0.4" />
        {/* Ön */}
        <rect x={fx} y={floor - fh} width={fw} height={fh} fill="#713E29" fillOpacity="0.14" stroke="#20211F" />
        <text x={fx} y={floor + 22}>ÖN</text>
        <line x1={fx} y1={floor - fh - 14} x2={fx + fw} y2={floor - fh - 14} stroke="#20211F" />
        <line x1={fx} y1={floor - fh - 14 - tick} x2={fx} y2={floor - fh - 14 + tick} stroke="#20211F" />
        <line x1={fx + fw} y1={floor - fh - 14 - tick} x2={fx + fw} y2={floor - fh - 14 + tick} stroke="#20211F" />
        <text x={fx + fw / 2} y={floor - fh - 22} textAnchor="middle">{dims.width_mm}</text>
        <line x1={fx - 14} y1={floor - fh} x2={fx - 14} y2={floor} stroke="#20211F" />
        <line x1={fx - 14 - tick} y1={floor - fh} x2={fx - 14 + tick} y2={floor - fh} stroke="#20211F" />
        <text x={fx - 20} y={floor - fh / 2} textAnchor="middle" transform={`rotate(-90 ${fx - 20} ${floor - fh / 2})`}>{dims.height_mm}</text>
        {/* Yan */}
        <rect x={sx} y={floor - fh} width={sw} height={fh} fill="#713E29" fillOpacity="0.08" stroke="#20211F" strokeDasharray="3 3" />
        <text x={sx} y={floor + 22}>YAN</text>
        <line x1={sx} y1={floor - fh - 14} x2={sx + sw} y2={floor - fh - 14} stroke="#20211F" />
        <text x={sx + sw / 2} y={floor - fh - 22} textAnchor="middle">{dims.depth_mm}</text>
        {/* Referans */}
        <rect x={rx} y={floor - rh} width={rw} height={rh} fill="none" stroke="#B7B3AA" strokeWidth="1.5" />
        <line x1={rx + 8} y1={floor - rh} x2={rx + 8} y2={floor} stroke="#B7B3AA" />
        <text x={rx} y={floor + 22} fill="#6B6A64">A4 KİTAP · 210 × 297</text>
        <text x={20} y={H - 14} fill="#6B6A64">ÖLÇÜLER MM · ÖLÇEKLİ ÇİZİM</text>
      </g>
    </svg>
  );
}
