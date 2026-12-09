import type { LegalDocument } from "@/lib/types";
import { formatDate } from "@/lib/format";

export function LegalBody({ doc }: { doc: LegalDocument }) {
  const [first, ...rest] = doc.body;
  return (
    <div className="legal-doc">
      <p className="meta muted">Sürüm {doc.version} · Son güncelleme {formatDate(doc.updated_at)}</p>
      {doc.is_draft && <p className="notice notice--amber" style={{ marginTop: 16 }}>{first}</p>}
      {(doc.is_draft ? rest : doc.body).map((p, i) => (p.startsWith("## ") ? <h2 key={i}>{p.slice(3)}</h2> : <p key={i}>{p}</p>))}
    </div>
  );
}
