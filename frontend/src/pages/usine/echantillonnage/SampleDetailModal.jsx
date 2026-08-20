import { CONFORMITY_LABELS, CONFORMITY_BADGE } from "./sampleLabels";

export function SampleDetailModal({ sample, onClose }) {
  const s = sample;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Échantillon — Fiche n°{s.materialReceipt?.id ?? "—"}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Produit</span>{s.materialReceipt?.productName ?? "—"}</div>
          <div><span className="detail-label">Fournisseur</span>{s.materialReceipt?.supplier ?? "—"}</div>
          <div><span className="detail-label">N° de lot</span>{s.materialReceipt?.lotNumber || "—"}</div>
          <div><span className="detail-label">Date d'analyse</span>{new Date(s.analyzedAt).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Analysé par</span>{s.analyzedByName}</div>
          <div>
            <span className="detail-label">Conclusion</span>
            <span className={`status-badge ${CONFORMITY_BADGE[s.conformity]}`}>{CONFORMITY_LABELS[s.conformity]}</span>
          </div>
        </div>

        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Paramètre</th>
                <th>Spécification</th>
                <th>Résultat observé</th>
                <th>Conformité</th>
              </tr>
            </thead>
            <tbody>
              {s.characteristics.map((c) => (
                <tr key={c.id}>
                  <td>{c.parameter}</td>
                  <td>{c.specification || "—"}</td>
                  <td>{c.result}</td>
                  <td>
                    {c.isConform === null || c.isConform === undefined ? (
                      "—"
                    ) : (
                      <span className={`status-badge ${c.isConform ? "status-valide" : "status-refuse"}`}>
                        {c.isConform ? "Conforme" : "Non conforme"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {s.observations && (
          <div className="detail-notes">
            <span className="detail-label">Observations</span>
            <p style={{ whiteSpace: "pre-line" }}>{s.observations}</p>
          </div>
        )}
      </div>
    </div>
  );
}
