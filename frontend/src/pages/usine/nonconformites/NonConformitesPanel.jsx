import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { NCFormModal } from "./NCFormModal";
import { NCDetailModal } from "./NCDetailModal";
import { SOURCE_LABELS, SEVERITY_LABELS, SEVERITY_BADGE, NC_STATUS_LABELS, NC_STATUS_BADGE } from "./ncLabels";

export function NonConformitesPanel({ canEdit }) {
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
      const data = await apiRequest("/non-conformities", { token });
      setItems(data.nonConformities);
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
    apiRequest(`/non-conformities/${selectedId}`, { token })
      .then((data) => setSelected(data.nonConformity))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>Non-conformités &amp; actions correctives</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Déclarer une non-conformité
            </button>
          )}
        </div>
        <p className="detail-muted">Suivi centralisé des non-conformités et de leurs actions correctives/préventives (CAPA).</p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : items.length === 0 ? (
          <p>Aucune non-conformité enregistrée.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Origine</th>
                  <th>Référence</th>
                  <th>Titre</th>
                  <th>Sévérité</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {items.map((nc) => (
                  <tr key={nc.id} onClick={() => setSelectedId(nc.id)}>
                    <td>{new Date(nc.detectedAt).toLocaleDateString("fr-FR")}</td>
                    <td>{SOURCE_LABELS[nc.source]}</td>
                    <td>{nc.referenceLabel || "—"}</td>
                    <td>{nc.title}</td>
                    <td><span className={`status-badge ${SEVERITY_BADGE[nc.severity]}`}>{SEVERITY_LABELS[nc.severity]}</span></td>
                    <td><span className={`status-badge ${NC_STATUS_BADGE[nc.status]}`}>{NC_STATUS_LABELS[nc.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <NCFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <NCDetailModal
          nonConformity={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            const data = await apiRequest(`/non-conformities/${selectedId}`, { token });
            setSelected(data.nonConformity);
            load();
          }}
        />
      )}
    </div>
  );
}
