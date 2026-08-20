import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { CHANGE_STATUS_LABELS, CHANGE_STATUS_BADGE } from "./changeLabels";

export function ChangeDetailModal({ change, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [decisionNotes, setDecisionNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const c = change;

  async function handleAction(action, body) {
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/changes/${c.id}/${action}`, { method: "POST", token, body });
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
          <h2>{c.title}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Domaines impactés</span>{c.impactedAreas || "—"}</div>
          <div>
            <span className="detail-label">Statut</span>
            <span className={`status-badge ${CHANGE_STATUS_BADGE[c.status]}`}>{CHANGE_STATUS_LABELS[c.status]}</span>
          </div>
          <div><span className="detail-label">Demandée par</span>{c.requestedBy ? `${c.requestedBy.firstName} ${c.requestedBy.lastName}` : "—"} le {new Date(c.requestedAt).toLocaleDateString("fr-FR")}</div>
          {c.approvedBy && (
            <div><span className="detail-label">Décision par</span>{`${c.approvedBy.firstName} ${c.approvedBy.lastName}`} le {new Date(c.approvedAt).toLocaleDateString("fr-FR")}</div>
          )}
          {c.implementedAt && (
            <div><span className="detail-label">Mise en œuvre le</span>{new Date(c.implementedAt).toLocaleDateString("fr-FR")}</div>
          )}
        </div>

        <div className="detail-notes">
          <span className="detail-label">Description</span>
          <p style={{ whiteSpace: "pre-line" }}>{c.description}</p>
        </div>
        {c.reason && (
          <div className="detail-notes">
            <span className="detail-label">Justification</span>
            <p style={{ whiteSpace: "pre-line" }}>{c.reason}</p>
          </div>
        )}
        {c.decisionNotes && (
          <div className="detail-notes">
            <span className="detail-label">Motif de la décision</span>
            <p style={{ whiteSpace: "pre-line" }}>{c.decisionNotes}</p>
          </div>
        )}

        {error && <p className="error-text">{error}</p>}

        {canEdit && c.status === "EN_ATTENTE" && (
          <>
            <label>
              Motif de la décision (optionnel)
              <textarea rows={2} value={decisionNotes} onChange={(e) => setDecisionNotes(e.target.value)} />
            </label>
            <div className="status-actions">
              <button type="button" className="btn-status btn-status-valide" disabled={submitting} onClick={() => handleAction("approve", { decisionNotes: decisionNotes.trim() || undefined })}>
                Approuver
              </button>
              <button type="button" className="btn-status btn-status-refuse" disabled={submitting} onClick={() => handleAction("reject", { decisionNotes: decisionNotes.trim() || undefined })}>
                Refuser
              </button>
            </div>
          </>
        )}

        {canEdit && c.status === "APPROUVEE" && (
          <div className="status-actions">
            <button type="button" className="btn-primary" disabled={submitting} onClick={() => handleAction("implement")}>
              Marquer comme mise en œuvre
            </button>
          </div>
        )}

        {canEdit && c.status === "MISE_EN_OEUVRE" && (
          <div className="status-actions">
            <button type="button" className="btn-primary" disabled={submitting} onClick={() => handleAction("close")}>
              Clôturer la modification
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
