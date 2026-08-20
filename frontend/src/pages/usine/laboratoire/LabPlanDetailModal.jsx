import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { RESULT_STATUS_LABELS, RESULT_STATUS_BADGE } from "./labLabels";

export function LabPlanDetailModal({ plan, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [resultValue, setResultValue] = useState("");
  const [status, setStatus] = useState("CONFORME");
  const [interpretation, setInterpretation] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [triggeringId, setTriggeringId] = useState(null);
  const [triggeredNcId, setTriggeredNcId] = useState(null);

  async function handleAddResult(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/lab/plans/${plan.id}/results`, {
        method: "POST",
        token,
        body: { resultValue: resultValue.trim(), status, interpretation: interpretation.trim() || undefined },
      });
      setResultValue("");
      setInterpretation("");
      setStatus("CONFORME");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTriggerNC(resultId) {
    setError("");
    setTriggeringId(resultId);
    try {
      const data = await apiRequest(`/lab/results/${resultId}/trigger-nc`, { method: "POST", token });
      setTriggeredNcId(data.nonConformityId);
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setTriggeringId(null);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{plan.parameter}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Lot</span>{plan.batch ? `${plan.batch.lotNumber} — ${plan.batch.productName}` : "—"}</div>
          <div><span className="detail-label">Spécification</span>{plan.specification}</div>
          <div><span className="detail-label">Méthode</span>{plan.method || "—"}</div>
          <div><span className="detail-label">Taille d'échantillon</span>{plan.sampleSize || "—"}</div>
        </div>

        {triggeredNcId && (
          <p className="success-text">Action corrective déclenchée (non-conformité #{triggeredNcId}). Retrouve-la dans Non-conformités.</p>
        )}
        {error && <p className="error-text">{error}</p>}

        {canEdit && (
          <form onSubmit={handleAddResult} className="stacked-form status-change-form">
            <h3>Nouveau résultat</h3>
            <div className="field-row">
              <label>
                Résultat obtenu
                <input value={resultValue} onChange={(e) => setResultValue(e.target.value)} required />
              </label>
              <label>
                Statut
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  {Object.entries(RESULT_STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Interprétation
              <textarea rows={2} value={interpretation} onChange={(e) => setInterpretation(e.target.value)} />
            </label>
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer le résultat"}
            </button>
          </form>
        )}

        <div className="status-history">
          <h3>Résultats de contrôle</h3>
          {!plan.results || plan.results.length === 0 ? (
            <p>Aucun résultat enregistré.</p>
          ) : (
            <ul>
              {plan.results.map((r) => (
                <li key={r.id}>
                  <div className="status-history-line">
                    <span className={`status-badge ${RESULT_STATUS_BADGE[r.status]}`}>{RESULT_STATUS_LABELS[r.status]}</span>
                    <span className="detail-muted">
                      {r.resultValue} — {new Date(r.testedAt).toLocaleDateString("fr-FR")}
                      {r.testedBy ? ` — ${r.testedBy.firstName} ${r.testedBy.lastName}` : ""}
                    </span>
                  </div>
                  {r.interpretation && <p className="status-history-obs">{r.interpretation}</p>}

                  {r.status === "NON_CONFORME" && (
                    r.nonConformityId ? (
                      <p className="status-history-obs">Action corrective déclenchée (non-conformité #{r.nonConformityId})</p>
                    ) : (
                      canEdit && (
                        <button
                          type="button"
                          className="btn-status btn-status-refuse"
                          disabled={triggeringId === r.id}
                          onClick={() => handleTriggerNC(r.id)}
                        >
                          {triggeringId === r.id ? "Déclenchement…" : "Déclencher une action corrective"}
                        </button>
                      )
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
