import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { PLAN_STATUS_LABELS, PLAN_STATUS_BADGE } from "./formationLabels";
import { SessionDetailModal } from "./SessionDetailModal";

const today = () => new Date().toISOString().slice(0, 10);

export function PlanEntryDetailModal({ entry, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [status, setStatus] = useState(entry.status);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionDate, setSessionDate] = useState(today());
  const [trainer, setTrainer] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  async function handleStatusChange(newStatus) {
    setStatus(newStatus);
    try {
      await apiRequest(`/formation/plan/${entry.id}`, { method: "PATCH", token, body: { status: newStatus } });
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSession(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/formation/plan/${entry.id}/sessions`, {
        method: "POST",
        token,
        body: {
          sessionDate,
          trainer: trainer.trim() || undefined,
          location: location.trim() || undefined,
          notes: notes.trim() || undefined,
        },
      });
      setTrainer("");
      setLocation("");
      setNotes("");
      setShowSessionForm(false);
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
          <h2>{entry.module?.title} — {entry.year}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Période prévue</span>{entry.plannedPeriod || "—"}</div>
          <div><span className="detail-label">Groupe cible</span>{entry.targetGroup || "—"}</div>
        </div>

        {canEdit ? (
          <label>
            Statut
            <select value={status} onChange={(e) => handleStatusChange(e.target.value)}>
              {Object.entries(PLAN_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        ) : (
          <div>
            <span className="detail-label">Statut</span>
            <span className={`status-badge ${PLAN_STATUS_BADGE[status]}`}>{PLAN_STATUS_LABELS[status]}</span>
          </div>
        )}

        {error && <p className="error-text">{error}</p>}

        {canEdit && (
          <button type="button" className="btn-status btn-status-valide" onClick={() => setShowSessionForm((v) => !v)}>
            Enregistrer une session
          </button>
        )}

        {showSessionForm && (
          <form onSubmit={handleAddSession} className="stacked-form status-change-form">
            <div className="field-row">
              <label>
                Date de la session
                <input type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} required />
              </label>
              <label>
                Formateur
                <input value={trainer} onChange={(e) => setTrainer(e.target.value)} />
              </label>
            </div>
            <label>
              Lieu
              <input value={location} onChange={(e) => setLocation(e.target.value)} />
            </label>
            <label>
              Observations
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer la session"}
            </button>
          </form>
        )}

        <div className="status-history">
          <h3>Sessions</h3>
          {!entry.sessions || entry.sessions.length === 0 ? (
            <p>Aucune session enregistrée.</p>
          ) : (
            <ul>
              {entry.sessions.map((s) => (
                <li key={s.id} className="clickable-history-item" onClick={() => setSelectedSessionId(s.id)}>
                  <div className="status-history-line">
                    <span className="detail-muted">
                      {new Date(s.sessionDate).toLocaleDateString("fr-FR")}
                      {s.trainer && ` — ${s.trainer}`}
                      {s.location && ` — ${s.location}`}
                      {` — ${s.attendees?.length ?? 0} participant(s)`}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {selectedSessionId != null && (
        <SessionDetailModal
          sessionId={selectedSessionId}
          canEdit={canEdit}
          onClose={() => setSelectedSessionId(null)}
          onChanged={onChanged}
        />
      )}
    </div>
  );
}
