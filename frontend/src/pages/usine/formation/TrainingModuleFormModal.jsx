import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function TrainingModuleFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [title, setTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [durationHours, setDurationHours] = useState("");
  const [recyclingMonths, setRecyclingMonths] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/formation/modules", {
        method: "POST",
        token,
        body: {
          title: title.trim(),
          objective: objective.trim() || undefined,
          targetAudience: targetAudience.trim() || undefined,
          durationHours: durationHours || undefined,
          recyclingMonths: recyclingMonths || undefined,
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
          <h2>Ajouter un module de formation</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Titre
            <input placeholder="ex: Hygiène GMP, Port des EPI…" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>

          <label>
            Objectif
            <textarea rows={2} value={objective} onChange={(e) => setObjective(e.target.value)} />
          </label>

          <label>
            Public cible
            <input placeholder="ex: Opérateurs production" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
          </label>

          <div className="field-row">
            <label>
              Durée (heures)
              <input type="number" min="0" step="0.5" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} />
            </label>
            <label>
              Recyclage (mois)
              <input type="number" min="1" value={recyclingMonths} onChange={(e) => setRecyclingMonths(e.target.value)} />
            </label>
          </div>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Ajouter le module"}
          </button>
        </form>
      </div>
    </div>
  );
}
