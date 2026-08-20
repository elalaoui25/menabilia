import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { ComplaintFormModal } from "./ComplaintFormModal";
import { ComplaintDetailModal } from "./ComplaintDetailModal";
import { COMPLAINT_STATUS_LABELS, COMPLAINT_STATUS_BADGE } from "./reclamationLabels";

export function ReclamationsPanel({ canEdit }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const selected = items.find((c) => c.id === selectedId) || null;

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/reclamations/complaints", { token });
      setItems(data.complaints);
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
          <h2>Réclamations clients</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Enregistrer une réclamation
            </button>
          )}
        </div>
        <p className="detail-muted">Centralisation, enquête et suivi de toute réclamation signalant qu'un produit ne correspond pas aux critères d'acceptation définis.</p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : items.length === 0 ? (
          <p>Aucune réclamation enregistrée.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Reçue le</th>
                  <th>Client</th>
                  <th>Lot / produit</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id} onClick={() => setSelectedId(c.id)}>
                    <td>{new Date(c.receivedAt).toLocaleDateString("fr-FR")}</td>
                    <td>{c.clientName}</td>
                    <td>{c.productionBatch ? `${c.productionBatch.lotNumber} — ${c.productionBatch.productName}` : (c.productName || "Non identifié")}</td>
                    <td><span className={`status-badge ${COMPLAINT_STATUS_BADGE[c.status]}`}>{COMPLAINT_STATUS_LABELS[c.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <ComplaintFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <ComplaintDetailModal
          complaint={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={() => load()}
        />
      )}
    </div>
  );
}
