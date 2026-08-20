import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { ChangeFormModal } from "./ChangeFormModal";
import { ChangeDetailModal } from "./ChangeDetailModal";
import { CHANGE_STATUS_LABELS, CHANGE_STATUS_BADGE } from "./changeLabels";

export function ChangesPanel({ canEdit }) {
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
      const data = await apiRequest("/changes", { token });
      setItems(data.changes);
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
    apiRequest(`/changes/${selectedId}`, { token })
      .then((data) => setSelected(data.change))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>Gestion des modifications</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Demander une modification
            </button>
          )}
        </div>
        <p className="detail-muted">Toute modification susceptible d'affecter la qualité du produit — formule, procédé, fournisseur — approuvée par le personnel autorisé avant sa mise en œuvre.</p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : items.length === 0 ? (
          <p>Aucune demande de modification enregistrée.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Demandée le</th>
                  <th>Titre</th>
                  <th>Domaines impactés</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id} onClick={() => setSelectedId(c.id)}>
                    <td>{new Date(c.requestedAt).toLocaleDateString("fr-FR")}</td>
                    <td>{c.title}</td>
                    <td>{c.impactedAreas || "—"}</td>
                    <td><span className={`status-badge ${CHANGE_STATUS_BADGE[c.status]}`}>{CHANGE_STATUS_LABELS[c.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <ChangeFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <ChangeDetailModal
          change={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            const data = await apiRequest(`/changes/${selectedId}`, { token });
            setSelected(data.change);
            load();
          }}
        />
      )}
    </div>
  );
}
