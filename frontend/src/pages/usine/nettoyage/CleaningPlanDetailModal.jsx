import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { TARGET_TYPE_LABELS, FREQUENCY_LABELS, verificationBadge } from "./cleaningLabels";

export function CleaningPlanDetailModal({ plan, canEdit, onClose, onChanged, onDeleted }) {
  const { token } = useAuth();

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    designation: plan.designation,
    targetType: plan.targetType,
    location: plan.location || "",
    product: plan.product,
    frequency: plan.frequency,
    instructions: plan.instructions || "",
    isActive: plan.isActive,
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleEditSave(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/cleaning/plans/${plan.id}`, {
        method: "PATCH",
        token,
        body: {
          designation: editForm.designation.trim(),
          targetType: editForm.targetType,
          location: editForm.location.trim() || undefined,
          product: editForm.product.trim(),
          frequency: editForm.frequency,
          instructions: editForm.instructions.trim() || undefined,
          isActive: editForm.isActive,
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

  async function handleDelete() {
    if (!window.confirm("Supprimer définitivement ce plan de nettoyage ?")) return;
    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/cleaning/plans/${plan.id}`, { method: "DELETE", token });
      onDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{plan.designation}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {!editing ? (
          <div className="detail-grid">
            <div><span className="detail-label">Type</span>{TARGET_TYPE_LABELS[plan.targetType]}</div>
            <div><span className="detail-label">Emplacement</span>{plan.location || "—"}</div>
            <div><span className="detail-label">Produit</span>{plan.product}</div>
            <div><span className="detail-label">Fréquence</span>{FREQUENCY_LABELS[plan.frequency]}</div>
            {plan.instructions && (
              <div><span className="detail-label">Mode opératoire</span>{plan.instructions}</div>
            )}
            <div>
              <span className="detail-label">Statut</span>
              <span className={`status-badge ${plan.isActive ? "status-valide" : "status-en_attente"}`}>
                {plan.isActive ? "Actif" : "Inactif"}
              </span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleEditSave} className="stacked-form">
            <label>
              Désignation
              <input value={editForm.designation} onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })} required />
            </label>
            <div className="field-row">
              <label>
                Type
                <select value={editForm.targetType} onChange={(e) => setEditForm({ ...editForm, targetType: e.target.value })}>
                  <option value="MATERIEL">Matériel</option>
                  <option value="SURFACE">Surface</option>
                </select>
              </label>
              <label>
                Emplacement
                <input value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} />
              </label>
            </div>
            <div className="field-row">
              <label>
                Produit
                <input value={editForm.product} onChange={(e) => setEditForm({ ...editForm, product: e.target.value })} required />
              </label>
              <label>
                Fréquence
                <select value={editForm.frequency} onChange={(e) => setEditForm({ ...editForm, frequency: e.target.value })}>
                  <option value="QUOTIDIENNE">Quotidienne</option>
                  <option value="HEBDOMADAIRE">Hebdomadaire</option>
                  <option value="MENSUELLE">Mensuelle</option>
                  <option value="TRIMESTRIELLE">Trimestrielle</option>
                  <option value="ANNUELLE">Annuelle</option>
                </select>
              </label>
            </div>
            <label>
              Mode opératoire
              <textarea rows={2} value={editForm.instructions} onChange={(e) => setEditForm({ ...editForm, instructions: e.target.value })} />
            </label>
            <label className="checkbox-line">
              <input type="checkbox" checked={editForm.isActive} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })} />
              Plan actif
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
          <div className="field-row">
            <button type="button" className="btn-link" onClick={() => setEditing(true)}>
              Modifier les informations
            </button>
            <button
              type="button"
              className="btn-status btn-status-refuse"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? "Suppression…" : "Supprimer le plan"}
            </button>
          </div>
        )}

        <div className="status-history">
          <h3>Fiche de suivi de nettoyage</h3>
          {!plan.logs || plan.logs.length === 0 ? (
            <p>Aucun nettoyage enregistré.</p>
          ) : (
            <ul>
              {plan.logs.map((log) => {
                const badge = verificationBadge(log.verification);
                return (
                  <li key={log.id}>
                    <div className="status-history-line">
                      <span className={`status-badge ${badge.cls}`}>{badge.label}</span>
                      <span className="detail-muted">
                        {new Date(log.performedAt).toLocaleDateString("fr-FR")} — {log.performedByName}
                        {log.productUsed && ` — ${log.productUsed}`}
                      </span>
                    </div>
                    {log.notes && <p className="status-history-obs">{log.notes}</p>}
                    {log.verification?.observation && (
                      <p className="status-history-obs">Vérification : {log.verification.observation}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
