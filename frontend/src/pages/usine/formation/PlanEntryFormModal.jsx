import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

const currentYear = new Date().getFullYear();

export function PlanEntryFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [modules, setModules] = useState([]);
  const [moduleId, setModuleId] = useState("");
  const [year, setYear] = useState(String(currentYear));
  const [plannedPeriod, setPlannedPeriod] = useState("");
  const [targetGroup, setTargetGroup] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest("/formation/modules", { token })
      .then((data) => setModules(data.modules.filter((m) => m.isActive)))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!moduleId) {
      setError("Sélectionne un module de formation.");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/formation/plan", {
        method: "POST",
        token,
        body: {
          moduleId: Number(moduleId),
          year: Number(year),
          plannedPeriod: plannedPeriod.trim() || undefined,
          targetGroup: targetGroup.trim() || undefined,
        },
      });
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Ajouter au plan annuel</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Module de formation
            <select value={moduleId} onChange={(e) => setModuleId(e.target.value)} required>
              <option value="">— Choisir —</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </label>

          <div className="field-row">
            <label>
              Année
              <input type="number" value={year} onChange={(e) => setYear(e.target.value)} required />
            </label>
            <label>
              Période prévue
              <input placeholder="ex: T1, Mars 2026…" value={plannedPeriod} onChange={(e) => setPlannedPeriod(e.target.value)} />
            </label>
          </div>

          <label>
            Groupe cible
            <input placeholder="ex: Opérateurs production" value={targetGroup} onChange={(e) => setTargetGroup(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Ajouter au plan"}
          </button>
        </form>
      </div>
    </div>
  );
}
