import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { PlanEntryFormModal } from "./PlanEntryFormModal";
import { PlanEntryDetailModal } from "./PlanEntryDetailModal";
import { PLAN_STATUS_LABELS, PLAN_STATUS_BADGE } from "./formationLabels";

export function PlanAnnuelPanel({ canEdit }) {
  const { token } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/formation/plan", { token });
      setEntries(data.entries);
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

  async function loadSelected() {
    if (selectedId == null) {
      setSelected(null);
      return;
    }
    try {
      const data = await apiRequest(`/formation/plan/${selectedId}`, { token });
      setSelected(data.entry);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadSelected();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <section className="card">
      <div className="panel-header">
        <h2>Plan annuel de formation</h2>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            Ajouter au plan
          </button>
        )}
      </div>
      <p className="detail-muted">Programmation annuelle des formations, sessions réalisées et évaluations.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : entries.length === 0 ? (
        <p>Aucune entrée de plan enregistrée.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Année</th>
                <th>Module</th>
                <th>Période</th>
                <th>Groupe cible</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} onClick={() => setSelectedId(entry.id)}>
                  <td>{entry.year}</td>
                  <td>{entry.module?.title}</td>
                  <td>{entry.plannedPeriod || "—"}</td>
                  <td>{entry.targetGroup || "—"}</td>
                  <td>
                    <span className={`status-badge ${PLAN_STATUS_BADGE[entry.status]}`}>{PLAN_STATUS_LABELS[entry.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <PlanEntryFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <PlanEntryDetailModal
          key={`${selected.id}-${selected.status}`}
          entry={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={() => {
            loadSelected();
            load();
          }}
        />
      )}
    </section>
  );
}
