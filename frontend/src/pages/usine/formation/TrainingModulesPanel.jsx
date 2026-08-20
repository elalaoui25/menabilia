import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { TrainingModuleFormModal } from "./TrainingModuleFormModal";
import { TrainingModuleDetailModal } from "./TrainingModuleDetailModal";

export function TrainingModulesPanel({ canEdit }) {
  const { token } = useAuth();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/formation/modules", { token });
      setModules(data.modules);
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

  const selected = modules.find((m) => m.id === selectedId);

  return (
    <section className="card">
      <div className="panel-header">
        <h2>Modules de formation</h2>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            Ajouter un module
          </button>
        )}
      </div>
      <p className="detail-muted">Catalogue des thèmes de formation disponibles.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : modules.length === 0 ? (
        <p>Aucun module de formation enregistré.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Public cible</th>
                <th>Durée</th>
                <th>Recyclage</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((m) => (
                <tr key={m.id} onClick={() => setSelectedId(m.id)}>
                  <td>{m.title}</td>
                  <td>{m.targetAudience || "—"}</td>
                  <td>{m.durationHours ? `${m.durationHours} h` : "—"}</td>
                  <td>{m.recyclingMonths ? `${m.recyclingMonths} mois` : "—"}</td>
                  <td>
                    <span className={`status-badge ${m.isActive ? "status-valide" : "status-en_attente"}`}>
                      {m.isActive ? "Actif" : "Inactif"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <TrainingModuleFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <TrainingModuleDetailModal
          trainingModule={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={load}
        />
      )}
    </section>
  );
}
