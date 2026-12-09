import Image from "next/image";
import { ObjectArt, parseArt } from "@/components/art/ObjectArt";
import type { ImageKind } from "@/lib/types";

/**
 * Görsel kaynağı soyutlaması: "art:" ile başlayan kaynaklar yerel konsept render'ı,
 * diğerleri next/image (AVIF/WebP, responsive, lazy) ile sunulur.
 */
export function MediaImage({
  src,
  alt,
  kind = "front",
  sizes = "(min-width: 900px) 33vw, 50vw",
  priority = false,
  slot,
  showConceptTag = false,
  className,
}: {
  src: string;
  alt: string;
  kind?: ImageKind;
  sizes?: string;
  priority?: boolean;
  slot?: string;
  showConceptTag?: boolean;
  className?: string;
}) {
  if (parseArt(src)) {
    return (
      <>
        <ObjectArt src={src} view={kind} title={alt} slot={slot} className={className} />
        {showConceptTag && <span className="concept-tag">Konsept görsel</span>}
      </>
    );
  }
  return (
    <>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} style={{ objectFit: "cover" }} />
      {showConceptTag && <span className="concept-tag">Konsept görsel</span>}
    </>
  );
}
