/**
 * Yerel, değiştirilebilir ürün placeholder görselleri.
 * Bunlar KONSEPT görsellerdir; gerçek üretim fotoğrafı olarak sunulmaz.
 * Gerçek fotoğraflar geldiğinde product_images.src alanı dosya yoluyla değiştirilir ve bu bileşen devreden çıkar.
 *
 * src biçimi:  art:<shape>:<tint>:<backdrop>   örn. art:fold:amber:travertine
 */
import type { ImageKind } from "@/lib/types";

type Shape = "fold" | "monolith" | "orbit" | "void" | "spectrum" | "axis";
type Tint = "amber" | "smoke" | "cobalt" | "clear" | "multi";
type Backdrop = "ivory" | "concrete" | "travertine" | "black";

const TINTS: Record<Tint, { fill: string; edge: string; deep: string; shadow: string }> = {
  amber: { fill: "#C46A2B", edge: "#F6BF86", deep: "#713E29", shadow: "#D9853E" },
  smoke: { fill: "#3B3835", edge: "#9C958E", deep: "#1C1B19", shadow: "#45413C" },
  cobalt: { fill: "#2E54AE", edge: "#9DB9F2", deep: "#293E68", shadow: "#3D66C4" },
  clear: { fill: "#D4DFDF", edge: "#FFFFFF", deep: "#93A9AB", shadow: "#B9CBCB" },
  multi: { fill: "#7C5FA0", edge: "#F0E6FF", deep: "#293E68", shadow: "#8C6FB0" },
};

const BACKDROPS: Record<Backdrop, { wall: string; floor: string; horizon: string; ink: string }> = {
  ivory: { wall: "#ECE9E2", floor: "#E1DDD4", horizon: "#D8D3C8", ink: "#20211F" },
  concrete: { wall: "#C9C5BE", floor: "#BAB5AD", horizon: "#AAA49B", ink: "#20211F" },
  travertine: { wall: "#E6DCCB", floor: "#D9CBB4", horizon: "#CBBBA0", ink: "#20211F" },
  black: { wall: "#171716", floor: "#1F1F1D", horizon: "#2A2A27", ink: "#F0EEE8" },
};

const MULTI = ["#C46A2B", "#2E54AE", "#B9455A", "#D9C25A", "#D4DFDF"];

export function parseArt(src: string): { shape: Shape; tint: Tint; backdrop: Backdrop } | null {
  if (!src.startsWith("art:")) return null;
  const [, shape, tint, backdrop] = src.split(":");
  return {
    shape: (shape as Shape) || "fold",
    tint: (tint as Tint) in TINTS ? (tint as Tint) : "clear",
    backdrop: (backdrop as Backdrop) in BACKDROPS ? (backdrop as Backdrop) : "ivory",
  };
}

interface Props {
  src: string;
  view?: ImageKind;
  title?: string;
  className?: string;
  /** Aynı sayfada aynı görsel birden fazla kez kullanılırsa benzersiz SVG id'leri için */
  slot?: string;
}

export function ObjectArt({ src, view = "front", title, className, slot = "a" }: Props) {
  const spec = parseArt(src);
  if (!spec) return null;
  const { shape, tint, backdrop } = spec;
  const t = TINTS[tint];
  const b = BACKDROPS[backdrop];
  const uid = `oa-${shape}-${tint}-${backdrop}-${view}-${slot}`.replace(/[^a-z0-9-]/gi, "");
  const isWall = shape === "spectrum";

  const viewBox =
    view === "detail" ? DETAIL_BOX[shape] : view === "in_situ" ? "0 0 800 1000" : "0 0 800 1000";
  const objTransform =
    view === "side"
      ? "translate(400 0) scale(0.62 1) translate(-400 0)"
      : view === "back"
        ? "translate(800 0) scale(-1 1)"
        : view === "in_situ"
          ? isWall
            ? "translate(160 120) scale(0.6)"
            : "translate(150 118) scale(0.62)"
          : undefined;

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.wall} />
          <stop offset="1" stopColor={b.horizon} />
        </linearGradient>
        <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.horizon} />
          <stop offset="0.25" stopColor={b.floor} />
          <stop offset="1" stopColor={b.floor} />
        </linearGradient>
        <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.deep} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={t.fill} stopOpacity="0.55" />
          <stop offset="1" stopColor={t.fill} stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0.2" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.48" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="0.56" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${uid}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={`${uid}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        {backdrop === "concrete" || backdrop === "travertine" ? (
          <filter id={`${uid}-grain`}>
            <feTurbulence type="fractalNoise" baseFrequency={backdrop === "concrete" ? 0.9 : 0.012} numOctaves="3" seed="7" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope={backdrop === "concrete" ? 0.18 : 0.14} />
            </feComponentTransfer>
            <feBlend in2="SourceGraphic" mode="multiply" />
          </filter>
        ) : null}
      </defs>

      {/* Mekân */}
      <rect width="800" height="1000" fill={`url(#${uid}-wall)`} />
      {!isWall && <rect y="700" width="800" height="300" fill={`url(#${uid}-floor)`} />}
      {(backdrop === "concrete" || backdrop === "travertine") && (
        <rect width="800" height="1000" fill={b.wall} opacity="0.5" filter={`url(#${uid}-grain)`} />
      )}
      {backdrop === "travertine" &&
        [140, 260, 410, 560].map((y, i) => (
          <path
            key={y}
            d={`M0 ${y} C 200 ${y - 14 + i * 3}, 420 ${y + 16}, 800 ${y - 6}`}
            stroke="#B9A88C"
            strokeOpacity="0.28"
            strokeWidth={i % 2 ? 1 : 2}
            fill="none"
          />
        ))}

      {view === "in_situ" && <Context isWall={isWall} b={b} />}

      <g transform={objTransform}>
        <Body shape={shape} t={t} uid={uid} />
      </g>
    </svg>
  );
}

const DETAIL_BOX: Record<Shape, string> = {
  fold: "240 230 320 400",
  monolith: "300 150 240 300",
  orbit: "300 260 260 325",
  void: "140 560 320 400",
  spectrum: "300 260 300 375",
  axis: "180 380 260 325",
};

function Context({ isWall, b }: { isWall: boolean; b: (typeof BACKDROPS)[Backdrop] }) {
  if (isWall) {
    return (
      <g>
        <rect x="90" y="820" width="620" height="38" fill={b.horizon} />
        <rect x="90" y="858" width="620" height="142" fill={b.floor} />
        <polygon points="560,0 800,0 800,640 470,1000 300,1000" fill="#fff" opacity="0.12" />
      </g>
    );
  }
  return (
    <g>
      {/* Plinth */}
      <rect x="170" y="590" width="460" height="410" fill={b.horizon} />
      <rect x="170" y="590" width="460" height="10" fill="#fff" opacity="0.18" />
      {/* Window light */}
      <polygon points="520,0 800,0 800,560 600,1000 380,1000" fill="#fff" opacity="0.1" />
    </g>
  );
}

function Shadow({ t, uid, cx, cy, rx, ry }: { t: (typeof TINTS)[Tint]; uid: string; cx: number; cy: number; rx: number; ry: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#000" opacity="0.18" filter={`url(#${uid}-blur)`} />
      <ellipse cx={cx + rx * 0.35} cy={cy + 8} rx={rx * 0.7} ry={ry * 0.9} fill={t.shadow} opacity="0.32" filter={`url(#${uid}-blur)`} />
      <ellipse cx={cx + rx * 0.45} cy={cy + 6} rx={rx * 0.22} ry={ry * 0.35} fill={t.edge} opacity="0.55" filter={`url(#${uid}-soft)`} />
    </g>
  );
}

function Body({ shape, t, uid }: { shape: Shape; t: (typeof TINTS)[Tint]; uid: string }) {
  const edge = { stroke: t.edge, strokeOpacity: 0.9, fill: "none", strokeLinejoin: "round" as const };
  switch (shape) {
    case "fold": {
      const surface =
        "M250 760 V440 C250 300 540 300 540 440 V610 L610 564 V394 C610 254 320 254 320 394 V714 Z";
      return (
        <g>
          <Shadow t={t} uid={uid} cx={430} cy={770} rx={250} ry={30} />
          <path d={surface} fill={`url(#${uid}-body)`} />
          <path d={surface} fill={`url(#${uid}-sheen)`} />
          <path d="M250 760 V440 C250 300 540 300 540 440 V610" {...edge} strokeWidth="3" />
          <path d="M320 714 V394 C320 254 610 254 610 394 V564" {...edge} strokeWidth="2" strokeOpacity="0.6" />
          <path d="M250 760 L320 714 M540 610 L610 564" stroke={t.edge} strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    }
    case "monolith": {
      const layers = Array.from({ length: 26 }, (_, i) => 216 + i * 21);
      return (
        <g>
          <Shadow t={t} uid={uid} cx={430} cy={768} rx={170} ry={26} />
          {/* side */}
          <polygon points="490,200 545,164 545,724 490,760" fill={t.fill} fillOpacity="0.62" />
          {layers.map((y) => (
            <line key={y} x1="490" y1={y} x2="545" y2={y - 36} stroke={t.edge} strokeOpacity="0.28" strokeWidth="1" />
          ))}
          {/* top */}
          <polygon points="310,200 365,164 545,164 490,200" fill={t.edge} fillOpacity="0.35" />
          {/* front */}
          <rect x="310" y="200" width="180" height="560" fill={`url(#${uid}-body)`} />
          <rect x="310" y="200" width="180" height="560" fill={`url(#${uid}-sheen)`} />
          {layers.map((y) => (
            <line key={`f${y}`} x1="310" y1={y} x2="490" y2={y} stroke={t.edge} strokeOpacity="0.08" />
          ))}
          <path d="M310 200 H490 L545 164 M490 200 V760" {...edge} strokeWidth="2.5" />
          <rect x="310" y="200" width="180" height="560" {...edge} strokeWidth="1.5" strokeOpacity="0.5" />
        </g>
      );
    }
    case "orbit": {
      return (
        <g>
          <Shadow t={t} uid={uid} cx={410} cy={712} rx={210} ry={24} />
          <path
            d="M400 260 a220 220 0 1 0 0.1 0 Z M400 400 a80 80 0 1 1 -0.1 0 Z"
            fillRule="evenodd"
            fill={`url(#${uid}-body)`}
          />
          <path d="M400 260 a220 220 0 1 0 0.1 0 Z" fill={`url(#${uid}-sheen)`} />
          <circle cx="400" cy="480" r="220" {...edge} strokeWidth="3" />
          <circle cx="400" cy="480" r="80" {...edge} strokeWidth="2" strokeOpacity="0.6" />
          <g transform="rotate(-8 400 480)">
            <path
              d="M400 250 a70 230 0 1 0 0.1 0 Z M400 380 a26 100 0 1 1 -0.1 0 Z"
              fillRule="evenodd"
              fill={t.deep}
              fillOpacity="0.55"
            />
            <ellipse cx="400" cy="480" rx="70" ry="230" {...edge} strokeWidth="2.5" />
          </g>
          <rect x="380" y="690" width="40" height="10" fill={t.edge} opacity="0.7" />
        </g>
      );
    }
    case "void": {
      const tray = "M150 690 C150 650 190 630 240 628 L590 610 C640 608 668 640 668 680 L672 742 C672 782 640 800 600 802 L220 818 C176 820 150 796 150 760 Z";
      const hole = "M300 690 C320 650 420 646 470 668 C520 690 520 740 470 752 C410 768 330 760 306 736 C292 722 292 704 300 690 Z";
      return (
        <g>
          <Shadow t={t} uid={uid} cx={420} cy={830} rx={300} ry={34} />
          <path d={tray} transform="translate(0 16)" fill={t.deep} fillOpacity="0.6" />
          <path d={`${tray} ${hole}`} fillRule="evenodd" fill={`url(#${uid}-body)`} />
          <path d={tray} fill={`url(#${uid}-sheen)`} />
          <path d={tray} {...edge} strokeWidth="3" />
          <path d={hole} {...edge} strokeWidth="2" strokeOpacity="0.7" />
          <circle cx="560" cy="690" r="34" fill="#F0EEE8" opacity="0.9" />
          <circle cx="552" cy="680" r="10" fill="#fff" opacity="0.8" />
        </g>
      );
    }
    case "spectrum": {
      const panels = [
        { x: 230, y: 230, w: 260, h: 380, c: MULTI[0] },
        { x: 330, y: 300, w: 240, h: 420, c: MULTI[1] },
        { x: 280, y: 420, w: 300, h: 220, c: MULTI[2] },
        { x: 410, y: 200, w: 160, h: 300, c: MULTI[3] },
        { x: 250, y: 560, w: 200, h: 200, c: MULTI[4] },
      ];
      return (
        <g>
          {panels.map((p, i) => (
            <rect key={`s${i}`} x={p.x + 28} y={p.y + 34} width={p.w} height={p.h} fill={p.c} opacity="0.22" filter={`url(#${uid}-blur)`} />
          ))}
          {panels.map((p, i) => (
            <g key={i}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={p.c} fillOpacity="0.42" />
              <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={`url(#${uid}-sheen)`} />
              <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" />
            </g>
          ))}
        </g>
      );
    }
    case "axis": {
      const L = (x: number, dir: 1 | -1) => {
        const v = dir === 1 ? `M${x} 420 h28 v312 h120 v28 h-148 Z` : `M${x} 420 h-28 v312 h-120 v28 h148 Z`;
        return v;
      };
      const books = [
        { x: 330, w: 34, h: 270, c: "#B7B3AA" },
        { x: 366, w: 26, h: 300, c: "#20211F" },
        { x: 394, w: 40, h: 250, c: "#713E29" },
        { x: 436, w: 30, h: 285, c: "#F0EEE8" },
      ];
      return (
        <g>
          <Shadow t={t} uid={uid} cx={410} cy={770} rx={260} ry={26} />
          {books.map((bk, i) => (
            <rect key={i} x={bk.x} y={760 - bk.h} width={bk.w} height={bk.h} fill={bk.c} stroke="#20211F" strokeOpacity="0.15" />
          ))}
          {[L(300, 1), L(500, -1)].map((d, i) => (
            <g key={i}>
              <path d={d} fill={`url(#${uid}-body)`} />
              <path d={d} fill={`url(#${uid}-sheen)`} />
              <path d={d} {...edge} strokeWidth="2.5" />
            </g>
          ))}
        </g>
      );
    }
  }
}
