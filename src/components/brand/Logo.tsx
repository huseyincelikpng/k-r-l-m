import { brand } from "@/config/brand";

/**
 * Geometrik marka sembolü: dikey bir akrilik düzlem ile ona açılı kesişen ikinci bir düzlem.
 * Kesişim alanı dolu; soldan giren ışık çizgisi kesişimde yön değiştirir (kırılma).
 * Hazır ikon, taç, elmas vb. süsleme kullanılmaz. Tek renk: currentColor.
 */
export function Symbol({ size = 28, className, title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="10" y="6" width="18" height="36" stroke="currentColor" strokeWidth="1.6" />
      <path d="M20 15 L40 9 V35 L20 41 Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="miter" />
      <path d="M20 15 L28 12.6 V38.6 L20 41 Z" fill="currentColor" />
      <path d="M2 27 H20 L28 24 L46 31" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

type Variant = "horizontal" | "vertical" | "word";

/**
 * Wordmark — metin merkezi yapılandırmadan (config/brand.ts) gelir.
 * tone: "dark" açık zemin için, "light" koyu zemin için; renk currentColor ile de verilebilir.
 */
export function Logo({
  variant = "word",
  tone,
  withSuffix = true,
  className = "",
}: {
  variant?: Variant;
  tone?: "dark" | "light";
  withSuffix?: boolean;
  className?: string;
}) {
  const color = tone === "light" ? "var(--c-ivory)" : tone === "dark" ? "var(--c-carbon)" : undefined;
  return (
    <span className={`logo logo--${variant} ${className}`} style={color ? { color } : undefined}>
      {variant !== "word" && <Symbol size={variant === "vertical" ? 40 : 26} />}
      <span className="logo__text">
        <span className="logo__name">{brand.name}</span>
        {withSuffix && <span className="logo__suffix">{brand.suffix}</span>}
      </span>
    </span>
  );
}
