import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { DEVIATION_STATUS_LABELS, DEVIATION_STATUS_BADGE } from "./deviationLabels";

export function DeviationDetailModal({ deviation, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [decisionNotes, setDecisionNotes] = useState("");
  const [preventiveAction, setPreventiveAction] = useState("");
  const [showClose, setShowClose] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const d = deviation;

  async function handleDecision(action) {
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/deviations/${d.id}/${action}`, {
        method: "POST",
        token,
        body: { decisionNotes: decisionNotes.trim() || undefined },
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
      await apiRequest(`/deviations/${d.id}/close`, {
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
          <h2>{d.title}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Portée</span>{d.scope || "—"}</div>
          <div>
            <span className="detail-label">Statut</span>
            <span className={`status-badge ${DEVIATION_STATUS_BADGE[d.status]}`}>{DEVIATION_STATUS_LABELS[d.status]}</span>
          </div>
          <div><span className="detail-label">Période</span>{new Date(d.startDate).toLocaleDateString("fr-FR")} → {new Date(d.endDate).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Demandée par</span>{d.requestedBy ? `${d.requestedBy.firstName} ${d.requestedBy.lastName}` : "—"} le {new Date(d.requestedAt).toLocaleDateString("fr-FR")}</div>
          {d.approvedBy && (
            <div><span className="detail-label">Décision par</span>{`${d.approvedBy.firstName} ${d.approvedBy.lastName}`} le {new Date(d.approvedAt).toLocaleDateString("fr-FR")}</div>
          )}
        </div>

        <div className="detail-notes">
          <span className="detail-label">Écart demandé</span>
          <p style={{ whiteSpace: "pre-line" }}>{d.description}</p>
        </div>
        <div className="detail-notes">
          <span className="detail-label">Justification</span>
          <p style={{ whiteSpace: "pre-line" }}>{d.justification}</p>
        </div>
        {d.decisionNotes && (
          <div className="detail-notes">
            <span className="detail-label">Motif de la décision</span>
            <p style={{ whiteSpace: "pre-line" }}>{d.decisionNotes}</p>
          </div>
        )}
        {d.preventiveAction && (
          <div className="detail-notes">
            <span className="detail-label">Action pour éviter la récurrence</span>
            <p style={{ whiteSpace: "pre-line" }}>{d.preventiveAction}</p>
          </div>
        )}

        {error && <p className="error-text">{error}</p>}

        {canEdit && d.status === "EN_ATTENTE" && (
          <>
            <label>
              Motif de la décision (optionnel)
              <textarea rows={2} value={decisionNotes} onChange={(e) => setDecisionNotes(e.target.value)} />
            </label>
            <div className="status-actions">
              <button type="button" className="btn-status btn-status-valide" disabled={submitting} onClick={() => handleDecision("approve")}>
                Approuver
              </button>
              <button type="button" className="btn-status btn-status-refuse" disabled={submitting} onClick={() => handleDecision("reject")}>
                Refuser
              </button>
            </div>
          </>
        )}

        {canEdit && d.status === "APPROUVEE" && (
          showClose ? (
            <form onSubmit={handleClose} className="stacked-form status-change-form">
              <label>
                Action pour éviter la récurrence
                <textarea rows={2} value={preventiveAction} onChange={(e) => setPreventiveAction(e.target.value)} required />
              </label>
              <button className="btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Enregistrement…" : "Clôturer la déviation"}
              </button>
            </form>
          ) : (
            <div className="status-actions">
              <button type="button" className="btn-primary" onClick={() => setShowClose(true)}>
                Clôturer la déviation
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
