import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { AUDIT_STATUS_LABELS } from "./docLabels";

export function AuditDetailModal({ audit, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [status, setStatus] = useState(audit.status);
  const [findings, setFindings] = useState(audit.findings || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/documentation/audits/${audit.id}`, {
        method: "PATCH",
        token,
        body: { status, findings: findings.trim() || undefined },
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
          <h2>Audit — {audit.scope}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Date</span>{new Date(audit.auditDate).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Auditeur</span>{audit.auditor}</div>
        </div>

        {canEdit ? (
          <form onSubmit={handleSave} className="stacked-form">
            <label>
              Statut
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {Object.entries(AUDIT_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label>
              Constats
              <textarea rows={4} value={findings} onChange={(e) => setFindings(e.target.value)} />
            </label>
            {error && <p className="error-text">{error}</p>}
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer"}
            </button>
          </form>
        ) : (
          <div className="detail-notes">
            <span className="detail-label">Constats</span>
            <p>{audit.findings || "—"}</p>
          </div>
        )}
      </div>
    </div>
  );
}
