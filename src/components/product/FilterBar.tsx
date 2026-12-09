"use client";
import { useRouter, usePathname } from "next/navigation";
import { useRef } from "react";

/**
 * Filtre çubuğu: standart GET formu (JS olmadan da çalışır). JS varsa değişiklikte otomatik uygulanır.
 */
export function FilterBar({
  collections,
  categories,
  colors,
  values,
  count,
}: {
  collections: { slug: string; name: string }[];
  categories: { slug: string; name: string }[];
  colors: { name: string }[];
  values: Record<string, string | undefined>;
  count: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);
  const apply = () => {
    if (!formRef.current) return;
    const params = new URLSearchParams();
    new FormData(formRef.current).forEach((v, k) => {
      if (typeof v === "string" && v.trim()) params.set(k, v.trim());
    });
    router.replace(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  };
  const hasFilters = Object.entries(values).some(([k, v]) => v && k !== "sort");

  return (
    <form ref={formRef} className="toolbar" method="get" onChange={(e) => (e.target as HTMLElement).tagName === "SELECT" && apply()} onSubmit={(e) => { e.preventDefault(); apply(); }} aria-label="Filtreler">
      <div className="filters">
        <div className="field">
          <label htmlFor="f-collection">Koleksiyon</label>
          <select id="f-collection" name="koleksiyon" className="select" defaultValue={values.koleksiyon ?? ""}>
            <option value="">Tümü</option>
            {collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-type">Obje türü</label>
          <select id="f-type" name="tur" className="select" defaultValue={values.tur ?? ""}>
            <option value="">Tümü</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-color">Renk</label>
          <select id="f-color" name="renk" className="select" defaultValue={values.renk ?? ""}>
            <option value="">Tümü</option>
            {colors.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-material">Malzeme</label>
          <select id="f-material" name="malzeme" className="select" defaultValue={values.malzeme ?? ""}>
            <option value="">Tümü</option>
            <option value="döküm akrilik">Döküm akrilik</option>
            <option value="füme">Füme akrilik</option>
            <option value="transparan">Transparan akrilik</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-status">Üretim durumu</label>
          <select id="f-status" name="durum" className="select" defaultValue={values.durum ?? ""}>
            <option value="">Tümü</option>
            <option value="available">Sipariş verilebilir</option>
            <option value="upcoming">Prototip / konsept</option>
          </select>
        </div>
        <div className="field" style={{ minWidth: 0 }}>
          <span className="field__label" id="f-price">Fiyat aralığı (TL)</span>
          <div style={{ display: "flex", gap: 6 }} role="group" aria-labelledby="f-price">
            <input name="min" className="input" inputMode="numeric" pattern="\d*" placeholder="En az" aria-label="En az" defaultValue={values.min ?? ""} style={{ width: 92 }} />
            <input name="max" className="input" inputMode="numeric" pattern="\d*" placeholder="En çok" aria-label="En çok" defaultValue={values.max ?? ""} style={{ width: 92 }} />
          </div>
        </div>
        <button type="submit" className="btn btn--secondary btn--small" style={{ minHeight: 40 }}>Uygula</button>
        {hasFilters && <a href={pathname} className="btn btn--ghost btn--small">Temizle</a>}
      </div>
      <div className="filters">
        <div className="field">
          <label htmlFor="f-sort">Sırala</label>
          <select id="f-sort" name="sirala" className="select" defaultValue={values.sirala ?? ""}>
            <option value="">Seçili objeler</option>
            <option value="newest">En yeni</option>
            <option value="price_asc">Fiyat artan</option>
            <option value="price_desc">Fiyat azalan</option>
          </select>
        </div>
        <p className="result-count" aria-live="polite">{count} obje</p>
      </div>
    </form>
  );
}
