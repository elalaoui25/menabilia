import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { COMPLAINT_STATUS_LABELS, COMPLAINT_STATUS_BADGE } from "./reclamationLabels";

export function ComplaintDetailModal({ complaint, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [investigation, setInvestigation] = useState(complaint.investigation || "");
  const [otherLotsChecked, setOtherLotsChecked] = useState(complaint.otherLotsChecked);
  const [preventiveAction, setPreventiveAction] = useState("");
  const [showClose, setShowClose] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const c = complaint;

  async function handleInvestigate(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/reclamations/complaints/${c.id}/investigate`, {
        method: "POST",
        token,
        body: { investigation: investigation.trim(), otherLotsChecked },
      });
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
      await apiRequest(`/reclamations/complaints/${c.id}/close`, {
        method: "POST",
        token,
        body: { preventiveAction: preventiveAction.trim() },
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
          <h2>Réclamation — {c.clientName}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Lot concerné</span>{c.productionBatch ? `${c.productionBatch.lotNumber} — ${c.productionBatch.productName}` : (c.productName || "Non identifié")}</div>
          <div><span className="detail-label">Coordonnées client</span>{c.contactInfo || "—"}</div>
          <div><span className="detail-label">Reçue le</span>{new Date(c.receivedAt).toLocaleDateString("fr-FR")}</div>
          <div>
            <span className="detail-label">Statut</span>
            <span className={`status-badge ${COMPLAINT_STATUS_BADGE[c.status]}`}>{COMPLAINT_STATUS_LABELS[c.status]}</span>
          </div>
        </div>

        <div className="detail-notes">
          <span className="detail-label">Nature de la réclamation</span>
          <p style={{ whiteSpace: "pre-line" }}>{c.description}</p>
        </div>

        {c.investigation && (
          <div className="detail-notes">
            <span className="detail-label">Enquête</span>
            <p style={{ whiteSpace: "pre-line" }}>{c.investigation}</p>
            <p className="detail-muted">{c.otherLotsChecked ? "Autres lots vérifiés." : "Autres lots non vérifiés."}</p>
          </div>
        )}
        {c.preventiveAction && (
          <div className="detail-notes">
            <span className="detail-label">Mesures préventives</span>
            <p style={{ whiteSpace: "pre-line" }}>{c.preventiveAction}</p>
          </div>
        )}

        {error && <p className="error-text">{error}</p>}

        {canEdit && c.status === "OUVERTE" && (
          <form onSubmit={handleInvestigate} className="stacked-form status-change-form">
            <label>
              Enquête menée
              <textarea rows={2} value={investigation} onChange={(e) => setInvestigation(e.target.value)} required />
            </label>
            <label className="checkbox-line">
              <input type="checkbox" checked={otherLotsChecked} onChange={(e) => setOtherLotsChecked(e.target.checked)} />
              D'autres lots ont été vérifiés
            </label>
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Ouvrir l'enquête"}
            </button>
          </form>
        )}

        {canEdit && c.status === "EN_COURS" && (
          showClose ? (
            <form onSubmit={handleClose} className="stacked-form status-change-form">
              <label>
                Mesures pour éviter la récurrence
                <textarea rows={2} value={preventiveAction} onChange={(e) => setPreventiveAction(e.target.value)} required />
              </label>
              <button className="btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Enregistrement…" : "Clôturer la réclamation"}
              </button>
            </form>
          ) : (
            <div className="status-actions">
              <button type="button" className="btn-primary" onClick={() => setShowClose(true)}>
                Clôturer la réclamation
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
