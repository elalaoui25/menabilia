import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { DeviationFormModal } from "./DeviationFormModal";
import { DeviationDetailModal } from "./DeviationDetailModal";
import { DEVIATION_STATUS_LABELS, DEVIATION_STATUS_BADGE } from "./deviationLabels";

export function DeviationsPanel({ canEdit }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/deviations", { token });
      setItems(data.deviations);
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

  useEffect(() => {
    if (selectedId == null) {
      setSelected(null);
      return;
    }
    apiRequest(`/deviations/${selectedId}`, { token })
      .then((data) => setSelected(data.deviation))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>Déviations</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Demander une déviation
            </button>
          )}
        </div>
        <p className="detail-muted">Écarts autorisés à l'avance, pour une durée définie, sur la base de données suffisantes — distincts d'une non-conformité constatée après coup.</p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : items.length === 0 ? (
          <p>Aucune déviation enregistrée.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Demandée le</th>
                  <th>Titre</th>
                  <th>Portée</th>
                  <th>Période</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {items.map((d) => (
                  <tr key={d.id} onClick={() => setSelectedId(d.id)}>
                    <td>{new Date(d.requestedAt).toLocaleDateString("fr-FR")}</td>
                    <td>{d.title}</td>
                    <td>{d.scope || "—"}</td>
                    <td>{new Date(d.startDate).toLocaleDateString("fr-FR")} → {new Date(d.endDate).toLocaleDateString("fr-FR")}</td>
                    <td><span className={`status-badge ${DEVIATION_STATUS_BADGE[d.status]}`}>{DEVIATION_STATUS_LABELS[d.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <DeviationFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <DeviationDetailModal
          deviation={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            const data = await apiRequest(`/deviations/${selectedId}`, { token });
            setSelected(data.deviation);
            load();
          }}
        />
      )}
    </div>
  );
}
