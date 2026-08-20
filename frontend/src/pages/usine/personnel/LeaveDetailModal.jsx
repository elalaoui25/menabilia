import { useEffect, useState } from "react";
import { apiRequest, apiUpload, fileUrl } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { LEAVE_TYPE_LABELS, LEAVE_STATUS_LABELS, LEAVE_STATUS_BADGE } from "./leaveLabels";

function daysBetween(start, end) {
  const ms = new Date(end) - new Date(start);
  return Math.round(ms / (1000 * 60 * 60 * 24)) + 1;
}

export function LeaveDetailModal({ leaveId, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [leave, setLeave] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [decidedByName, setDecidedByName] = useState("");
  const [decisionNotes, setDecisionNotes] = useState("");
  const [showRefuse, setShowRefuse] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest(`/leave/${leaveId}`, { token });
      setLeave(data.leave);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaveId]);

  async function handleDecide(decision) {
    setError("");
    setSubmitting(true);
    try {
      const data = await apiRequest(`/leave/${leaveId}/decide`, {
        method: "POST",
        token,
        body: { decision, decidedByName: decidedByName.trim(), decisionNotes: decisionNotes.trim() || undefined },
      });
      setLeave(data.leave);
      setShowRefuse(false);
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const data = await apiUpload(`/leave/${leaveId}/justificatif`, { file, token });
      setLeave(data.leave);
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  if (loading || !leave) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Demande</h2>
            <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
          </div>
          {loading ? <p>Chargement…</p> : <p className="error-text">{error || "Introuvable."}</p>}
        </div>
      </div>
    );
  }

  const l = leave;
  const justificatifUrl = fileUrl(l.justificatif);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{l.employee.firstName} {l.employee.lastName} — {LEAVE_TYPE_LABELS[l.type]}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Type</span><span className="category-badge">{LEAVE_TYPE_LABELS[l.type]}</span></div>
          <div>
            <span className="detail-label">Statut</span>
            <span className={`status-badge ${LEAVE_STATUS_BADGE[l.status]}`}>{LEAVE_STATUS_LABELS[l.status]}</span>
          </div>
          <div><span className="detail-label">Du</span>{new Date(l.startDate).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Au</span>{new Date(l.endDate).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Durée</span>{daysBetween(l.startDate, l.endDate)} jour(s)</div>
        </div>

        {l.reason && (
          <div className="detail-notes">
            <span className="detail-label">Motif</span>
            <p style={{ whiteSpace: "pre-line" }}>{l.reason}</p>
          </div>
        )}

        <div className="status-history">
          <h3>Justificatif</h3>
          {justificatifUrl && (
            <a href={justificatifUrl} target="_blank" rel="noreferrer" className="file-attach-link">
              📎 {l.justificatifOriginalName}
            </a>
          )}
          {canEdit && (
            <label className="btn-link" style={{ cursor: "pointer", display: "block", marginTop: "0.4rem" }}>
              {uploading ? "Envoi…" : justificatifUrl ? "Remplacer le justificatif" : "Joindre un justificatif"}
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: "none" }} onChange={handleUpload} />
            </label>
          )}
        </div>

        <div className="status-history">
          <h3>Décision</h3>
          <p className="detail-muted">
            {l.decidedByName ? `${l.decidedByName} le ${new Date(l.decidedAt).toLocaleDateString("fr-FR")}` : "en attente"}
          </p>
          {l.decisionNotes && <p className="detail-muted">{l.decisionNotes}</p>}
        </div>

        {error && <p className="error-text">{error}</p>}

        {canEdit && l.status === "EN_ATTENTE" && (
          <>
            <label>
              Nom du valideur
              <input value={decidedByName} onChange={(e) => setDecidedByName(e.target.value)} placeholder="Nom de la personne qui décide" />
            </label>
            <div className="status-actions">
              <button
                type="button"
                className="btn-status btn-status-valide"
                disabled={submitting || !decidedByName.trim()}
                onClick={() => handleDecide("VALIDE")}
              >
                Valider
              </button>
              <button type="button" className="btn-status btn-status-refuse" disabled={submitting} onClick={() => setShowRefuse((v) => !v)}>
                Refuser
              </button>
            </div>
            {showRefuse && (
              <form
                className="stacked-form status-change-form"
                onSubmit={(e) => { e.preventDefault(); handleDecide("REFUSE"); }}
              >
                <label>
                  Motif du refus
                  <textarea rows={2} value={decisionNotes} onChange={(e) => setDecisionNotes(e.target.value)} />
                </label>
                <button className="btn-primary" type="submit" disabled={submitting || !decidedByName.trim()}>
                  Confirmer le refus
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
