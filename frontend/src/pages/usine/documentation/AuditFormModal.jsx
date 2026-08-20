import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

const today = () => new Date().toISOString().slice(0, 10);

export function AuditFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [auditDate, setAuditDate] = useState(today());
  const [scope, setScope] = useState("");
  const [auditor, setAuditor] = useState("");
  const [findings, setFindings] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/documentation/audits", {
        method: "POST",
        token,
        body: {
          auditDate,
          scope: scope.trim(),
          auditor: auditor.trim(),
          findings: findings.trim() || undefined,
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
          <h2>Planifier un audit interne</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="field-row">
            <label>
              Date
              <input type="date" value={auditDate} onChange={(e) => setAuditDate(e.target.value)} required />
            </label>
            <label>
              Auditeur
              <input value={auditor} onChange={(e) => setAuditor(e.target.value)} required />
            </label>
          </div>

          <label>
            Périmètre audité
            <input placeholder="ex: Réception matières premières, Production…" value={scope} onChange={(e) => setScope(e.target.value)} required />
          </label>

          <label>
            Constats (si déjà réalisé)
            <textarea rows={3} value={findings} onChange={(e) => setFindings(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Créer l'audit"}
          </button>
        </form>
      </div>
    </div>
  );
}
