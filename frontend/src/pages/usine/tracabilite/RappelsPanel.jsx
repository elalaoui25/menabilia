import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { RecallFormModal } from "./RecallFormModal";
import { RecallDetailModal } from "./RecallDetailModal";
import { RECALL_STATUS_LABELS, RECALL_STATUS_BADGE } from "./reclamationLabels";

export function RappelsPanel({ canEdit }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const selected = items.find((r) => r.id === selectedId) || null;

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/reclamations/recalls", { token });
      setItems(data.recalls);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>Rappels de lot</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Déclencher un rappel
            </button>
          )}
        </div>
        <p className="detail-muted">Retrait organisé d'un lot déjà mis sur le marché, avec information des autorités compétentes si la sécurité du consommateur est concernée.</p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : items.length === 0 ? (
          <p>Aucun rappel en cours ou passé.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Déclenché le</th>
                  <th>Lot</th>
                  <th>Produit</th>
                  <th>Autorités informées</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id} onClick={() => setSelectedId(r.id)}>
                    <td>{new Date(r.initiatedAt).toLocaleDateString("fr-FR")}</td>
                    <td>{r.productionBatch?.lotNumber || "—"}</td>
                    <td>{r.productionBatch?.productName || "—"}</td>
                    <td>
                      <span className={`status-badge ${r.authoritiesNotified ? "status-valide" : "status-refuse"}`}>
                        {r.authoritiesNotified ? "Oui" : "Non"}
                      </span>
                    </td>
                    <td><span className={`status-badge ${RECALL_STATUS_BADGE[r.status]}`}>{RECALL_STATUS_LABELS[r.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <RecallFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <RecallDetailModal
          recall={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={() => load()}
        />
      )}
    </div>
  );
}
