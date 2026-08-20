import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import {
  SOURCE_LABELS,
  SEVERITY_LABELS,
  SEVERITY_BADGE,
  NC_STATUS_LABELS,
  NC_STATUS_BADGE,
  ACTION_STATUS_LABELS,
  ACTION_STATUS_BADGE,
} from "./ncLabels";

const today = () => new Date().toISOString().slice(0, 10);

function CompleteActionForm({ action, onDone }) {
  const { token } = useAuth();
  const [completedDate, setCompletedDate] = useState(today());
  const [isEffective, setIsEffective] = useState(true);
  const [effectivenessNotes, setEffectivenessNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/non-conformities/actions/${action.id}/complete`, {
        method: "PATCH",
        token,
        body: { completedDate, isEffective, effectivenessNotes: effectivenessNotes.trim() || undefined },
      });
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="stacked-form status-change-form">
      <label>
        Date de clôture
        <input type="date" value={completedDate} onChange={(e) => setCompletedDate(e.target.value)} required />
      </label>
      <label className="checkbox-line">
        <input type="checkbox" checked={isEffective} onChange={(e) => setIsEffective(e.target.checked)} />
        Action efficace
      </label>
      <label>
        Observations sur l'efficacité
        <textarea rows={2} value={effectivenessNotes} onChange={(e) => setEffectivenessNotes(e.target.value)} />
      </label>
      {error && <p className="error-text">{error}</p>}
      <button className="btn-primary" type="submit" disabled={submitting}>
        {submitting ? "Enregistrement…" : "Clôturer l'action"}
      </button>
    </form>
  );
}

export function NCDetailModal({ nonConformity, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [showActionForm, setShowActionForm] = useState(false);
  const [description, setDescription] = useState("");
  const [responsible, setResponsible] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [completingId, setCompletingId] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nc = nonConformity;
  const allActionsClosed = nc.actions.length > 0 && nc.actions.every((a) => a.status === "TERMINEE");

  async function handleAddAction(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/non-conformities/${nc.id}/actions`, {
        method: "POST",
        token,
        body: {
          description: description.trim(),
          responsible: responsible.trim() || undefined,
          dueDate: dueDate || undefined,
        },
      });
      setDescription("");
      setResponsible("");
      setDueDate("");
      setShowActionForm(false);
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClose() {
    if (!window.confirm("Clôturer définitivement cette non-conformité ?")) return;
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/non-conformities/${nc.id}/close`, { method: "POST", token });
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
          <h2>{nc.title}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Origine</span>{SOURCE_LABELS[nc.source]}</div>
          <div><span className="detail-label">Référence</span>{nc.referenceLabel || "—"}</div>
          <div>
            <span className="detail-label">Sévérité</span>
            <span className={`status-badge ${SEVERITY_BADGE[nc.severity]}`}>{SEVERITY_LABELS[nc.severity]}</span>
          </div>
          <div>
            <span className="detail-label">Statut</span>
            <span className={`status-badge ${NC_STATUS_BADGE[nc.status]}`}>{NC_STATUS_LABELS[nc.status]}</span>
          </div>
          <div><span className="detail-label">Détectée le</span>{new Date(nc.detectedAt).toLocaleDateString("fr-FR")}</div>
          <div><span className="detail-label">Détectée par</span>{nc.detectedBy ? `${nc.detectedBy.firstName} ${nc.detectedBy.lastName}` : "—"}</div>
        </div>
        <div className="detail-notes">
          <span className="detail-label">Description</span>
          <p style={{ whiteSpace: "pre-line" }}>{nc.description}</p>
        </div>

        {error && <p className="error-text">{error}</p>}

        {canEdit && nc.status !== "CLOTUREE" && (
          <div className="status-actions">
            <button type="button" className="btn-status btn-status-valide" onClick={() => setShowActionForm((v) => !v)}>
              Ajouter une action corrective/préventive
            </button>
            {allActionsClosed && (
              <button type="button" className="btn-primary" disabled={submitting} onClick={handleClose}>
                Clôturer la non-conformité
              </button>
            )}
          </div>
        )}

        {showActionForm && (
          <form onSubmit={handleAddAction} className="stacked-form status-change-form">
            <label>
              Description de l'action
              <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required />
            </label>
            <div className="field-row">
              <label>
                Responsable
                <input value={responsible} onChange={(e) => setResponsible(e.target.value)} />
              </label>
              <label>
                Échéance
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </label>
            </div>
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Ajouter l'action"}
            </button>
          </form>
        )}

        <div className="status-history">
          <h3>Actions correctives / préventives</h3>
          {nc.actions.length === 0 ? (
            <p>Aucune action enregistrée.</p>
          ) : (
            <ul>
              {nc.actions.map((a) => (
                <li key={a.id}>
                  <div className="status-history-line">
                    <span className={`status-badge ${ACTION_STATUS_BADGE[a.status]}`}>{ACTION_STATUS_LABELS[a.status]}</span>
                    <span className="detail-muted">
                      {a.responsible && `${a.responsible} — `}
                      {a.dueDate && `échéance ${new Date(a.dueDate).toLocaleDateString("fr-FR")}`}
                    </span>
                  </div>
                  <p className="status-history-obs">{a.description}</p>
                  {a.completedDate && (
                    <p className="status-history-obs">
                      Clôturée le {new Date(a.completedDate).toLocaleDateString("fr-FR")} —{" "}
                      {a.isEffective ? "efficace" : "non efficace"}
                      {a.effectivenessNotes && ` — ${a.effectivenessNotes}`}
                    </p>
                  )}
                  {canEdit && a.status !== "TERMINEE" && (
                    completingId === a.id ? (
                      <CompleteActionForm
                        action={a}
                        onDone={() => {
                          setCompletingId(null);
                          onChanged();
                        }}
                      />
                    ) : (
                      <button type="button" className="btn-link" onClick={() => setCompletingId(a.id)}>
                        Clôturer cette action
                      </button>
                    )
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
