"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Çerez bildirimi. Site şu anda yalnızca zorunlu depolama kullanır; isteğe bağlı (analitik) çerezler
 * yalnızca "Tümünü kabul et" seçildiğinde ve ileride bir analitik servis yapılandırıldığında yüklenir.
 * Tercih `kirilim_consent` çerezinde saklanır: "necessary" | "all".
 */
export function CookieBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(!document.cookie.split("; ").some((c) => c.startsWith("kirilim_consent=")));
  }, []);
  if (!show) return null;
  const choose = (v: "necessary" | "all") => {
    document.cookie = `kirilim_consent=${v}; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax`;
    setShow(false);
  };
  return (
    <div className="cookie-bar inverse" role="region" aria-label="Çerez tercihleri">
      <p>
        Sitemiz yalnızca çalışması için gerekli çerezleri kullanır. İsteğe bağlı çerezler izniniz olmadan çalıştırılmaz.{" "}
        <Link href="/yasal/cerez-politikasi" className="link">Çerez politikası</Link>
      </p>
      <div className="cookie-bar__actions">
        <button type="button" className="btn btn--secondary btn--small" onClick={() => choose("necessary")}>Yalnızca gerekli</button>
        <button type="button" className="btn btn--secondary btn--small" onClick={() => choose("all")}>Tümünü kabul et</button>
      </div>
    </div>
  );
}
