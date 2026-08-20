import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function TrainingModuleDetailModal({ trainingModule, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: trainingModule.title,
    objective: trainingModule.objective || "",
    targetAudience: trainingModule.targetAudience || "",
    durationHours: trainingModule.durationHours ?? "",
    recyclingMonths: trainingModule.recyclingMonths ?? "",
    isActive: trainingModule.isActive,
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/formation/modules/${trainingModule.id}`, {
        method: "PATCH",
        token,
        body: {
          title: form.title.trim(),
          objective: form.objective.trim() || undefined,
          targetAudience: form.targetAudience.trim() || undefined,
          durationHours: form.durationHours || undefined,
          recyclingMonths: form.recyclingMonths || undefined,
          isActive: form.isActive,
        },
      });
      setEditing(false);
      onChanged();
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
          <h2>{trainingModule.title}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {!editing ? (
          <div className="detail-grid">
            <div><span className="detail-label">Public cible</span>{trainingModule.targetAudience || "—"}</div>
            <div><span className="detail-label">Durée</span>{trainingModule.durationHours ? `${trainingModule.durationHours} h` : "—"}</div>
            <div><span className="detail-label">Recyclage</span>{trainingModule.recyclingMonths ? `${trainingModule.recyclingMonths} mois` : "—"}</div>
            <div>
              <span className="detail-label">Statut</span>
              <span className={`status-badge ${trainingModule.isActive ? "status-valide" : "status-en_attente"}`}>
                {trainingModule.isActive ? "Actif" : "Inactif"}
              </span>
            </div>
            {trainingModule.objective && (
              <div><span className="detail-label">Objectif</span>{trainingModule.objective}</div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSave} className="stacked-form">
            <label>
              Titre
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </label>
            <label>
              Objectif
              <textarea rows={2} value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} />
            </label>
            <label>
              Public cible
              <input value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} />
            </label>
            <div className="field-row">
              <label>
                Durée (heures)
                <input type="number" min="0" step="0.5" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: e.target.value })} />
              </label>
              <label>
                Recyclage (mois)
                <input type="number" min="1" value={form.recyclingMonths} onChange={(e) => setForm({ ...form, recyclingMonths: e.target.value })} />
              </label>
            </div>
            <label className="checkbox-line">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Module actif
            </label>
            <div className="field-row">
              <button className="btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Enregistrement…" : "Enregistrer les modifications"}
              </button>
              <button type="button" className="btn-secondary" onClick={() => setEditing(false)} disabled={submitting}>
                Annuler
              </button>
            </div>
          </form>
        )}

        {error && <p className="error-text">{error}</p>}

        {canEdit && !editing && (
          <button type="button" className="btn-link" onClick={() => setEditing(true)}>
            Modifier les informations
          </button>
        )}
      </div>
    </div>
  );
}
