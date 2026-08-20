import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { RECALL_STATUS_LABELS, RECALL_STATUS_BADGE } from "./reclamationLabels";

export function RecallDetailModal({ recall, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [notes, setNotes] = useState("");
  const [showClose, setShowClose] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const r = recall;

  async function handleNotify() {
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/reclamations/recalls/${r.id}/notify-authorities`, { method: "POST", token });
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClose(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/reclamations/recalls/${r.id}/close`, {
        method: "POST",
        token,
        body: { notes: notes.trim() || undefined },
      });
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
          <h2>Rappel — {r.productionBatch ? r.productionBatch.lotNumber : "…"}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Produit</span>{r.productionBatch?.productName || "—"}</div>
          <div><span className="detail-label">Déclenché le</span>{new Date(r.initiatedAt).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Déclenché par</span>{r.initiatedBy ? `${r.initiatedBy.firstName} ${r.initiatedBy.lastName}` : "—"}</div>
          <div>
            <span className="detail-label">Statut</span>
            <span className={`status-badge ${RECALL_STATUS_BADGE[r.status]}`}>{RECALL_STATUS_LABELS[r.status]}</span>
          </div>
          <div>
            <span className="detail-label">Autorités informées</span>
            <span className={`status-badge ${r.authoritiesNotified ? "status-valide" : "status-refuse"}`}>
              {r.authoritiesNotified ? "Oui" : "Non"}
            </span>
          </div>
        </div>

        <div className="detail-notes">
          <span className="detail-label">Motif</span>
          <p style={{ whiteSpace: "pre-line" }}>{r.reason}</p>
        </div>
        {r.notes && (
          <div className="detail-notes">
            <span className="detail-label">Notes de clôture</span>
            <p style={{ whiteSpace: "pre-line" }}>{r.notes}</p>
          </div>
        )}

        {error && <p className="error-text">{error}</p>}

        {canEdit && r.status !== "CLOTURE" && (
          <div className="status-actions">
            {!r.authoritiesNotified && (
              <button type="button" className="btn-status btn-status-quarantaine" disabled={submitting} onClick={handleNotify}>
                Marquer les autorités informées
              </button>
            )}
            {!showClose && (
              <button type="button" className="btn-primary" onClick={() => setShowClose(true)}>
                Clôturer le rappel
              </button>
            )}
          </div>
        )}

        {canEdit && showClose && r.status !== "CLOTURE" && (
          <form onSubmit={handleClose} className="stacked-form status-change-form">
            <label>
              Notes de clôture
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Confirmer la clôture"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
