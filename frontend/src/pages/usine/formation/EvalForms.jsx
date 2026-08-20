import { useState } from "react";
import {
  RATING_4_LABELS,
  RATING_4_OPTIONS,
  HOT_EVAL_SECTIONS,
  MASTERY_LEVEL_LABELS,
  MASTERY_LEVEL_OPTIONS,
} from "./evaluationChecklists";

function buildInitialAnswers(existingAnswers) {
  const byKey = new Map((existingAnswers ?? []).map((a) => [`${a.section}::${a.criterion}`, a.rating]));
  const rows = [];
  HOT_EVAL_SECTIONS.forEach(({ section, criteria }) => {
    criteria.forEach((criterion) => {
      rows.push({ section, criterion, rating: byKey.get(`${section}::${criterion}`) || "" });
    });
  });
  return rows;
}

export function HotEvalForm({ attendee, onSubmit, onCancel }) {
  const [rows, setRows] = useState(() => buildInitialAnswers(attendee.hotEvalAnswers));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateRow(section, criterion, rating) {
    setRows((prev) => prev.map((r) => (r.section === section && r.criterion === criterion ? { ...r, rating } : r)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (rows.some((r) => !r.rating)) {
      setError("Réponds à tous les critères avant d'enregistrer.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({ answers: rows });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="stacked-form status-change-form">
      <h3>Fiche d'évaluation à chaud de la formation</h3>
      {HOT_EVAL_SECTIONS.map(({ section, criteria }) => (
        <fieldset key={section}>
          <legend>{section}</legend>
          {criteria.map((criterion) => {
            const row = rows.find((r) => r.section === section && r.criterion === criterion);
            return (
              <div key={criterion} className="checklist-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.35rem" }}>
                <span>{criterion}</span>
                <div className="field-row" style={{ gap: "1rem" }}>
                  {RATING_4_OPTIONS.map((opt) => (
                    <label key={opt} className="checkbox-line">
                      <input
                        type="radio"
                        name={`${section}-${criterion}`}
                        checked={row?.rating === opt}
                        onChange={() => updateRow(section, criterion, opt)}
                      />
                      {RATING_4_LABELS[opt]}
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </fieldset>
      ))}
      {error && <p className="error-text">{error}</p>}
      <div className="field-row">
        <button className="btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Enregistrement…" : "Enregistrer l'évaluation à chaud"}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={submitting}>
          Annuler
        </button>
      </div>
    </form>
  );
}

export function ColdEvalForm({ attendee, onSubmit, onCancel }) {
  const [objectives, setObjectives] = useState(() =>
    attendee.coldEvalObjectives?.length
      ? attendee.coldEvalObjectives.map((o) => ({ objective: o.objective, masteryLevel: o.masteryLevel }))
      : [{ objective: "", masteryLevel: "MAITRISEE" }]
  );
  const [observations, setObservations] = useState(attendee.coldEvalObservations || "");
  const [rhAppreciation, setRhAppreciation] = useState(attendee.coldEvalRHAppreciation || "");
  const [qualityVisa, setQualityVisa] = useState(attendee.coldEvalQualityVisa || "");
  const [rhVisa, setRhVisa] = useState(attendee.coldEvalRHVisa || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateObjective(index, changes) {
    setObjectives((prev) => prev.map((o, i) => (i === index ? { ...o, ...changes } : o)));
  }

  function addObjective() {
    setObjectives((prev) => [...prev, { objective: "", masteryLevel: "MAITRISEE" }]);
  }

  function removeObjective(index) {
    setObjectives((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const cleaned = objectives.filter((o) => o.objective.trim());
    setSubmitting(true);
    try {
      await onSubmit({
        objectives: cleaned.map((o) => ({ objective: o.objective.trim(), masteryLevel: o.masteryLevel })),
        observations: observations.trim() || undefined,
        rhAppreciation: rhAppreciation.trim() || undefined,
        qualityVisa: qualityVisa.trim() || undefined,
        rhVisa: rhVisa.trim() || undefined,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="stacked-form status-change-form">
      <h3>Fiche d'évaluation à froid de la formation</h3>
      <p className="detail-muted">Objectifs de formation renseignés par le responsable de service.</p>

      {objectives.map((row, idx) => (
        <div key={idx} className="field-row">
          <label style={{ flex: 2 }}>
            Objectif de formation
            <input value={row.objective} onChange={(e) => updateObjective(idx, { objective: e.target.value })} />
          </label>
          <label style={{ flex: 1 }}>
            Maîtrise
            <select value={row.masteryLevel} onChange={(e) => updateObjective(idx, { masteryLevel: e.target.value })}>
              {MASTERY_LEVEL_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{MASTERY_LEVEL_LABELS[opt]}</option>
              ))}
            </select>
          </label>
          {objectives.length > 1 && (
            <button type="button" className="btn-link" onClick={() => removeObjective(idx)}>Retirer</button>
          )}
        </div>
      ))}
      <button type="button" className="btn-link" onClick={addObjective}>+ Ajouter un objectif</button>

      <label>
        Observations
        <textarea rows={2} value={observations} onChange={(e) => setObservations(e.target.value)} />
      </label>
      <label>
        Appréciation du RH
        <textarea rows={2} value={rhAppreciation} onChange={(e) => setRhAppreciation(e.target.value)} />
      </label>
      <div className="field-row">
        <label>
          Visa Responsable Qualité
          <input value={qualityVisa} onChange={(e) => setQualityVisa(e.target.value)} />
        </label>
        <label>
          Visa RRH
          <input value={rhVisa} onChange={(e) => setRhVisa(e.target.value)} />
        </label>
      </div>

      {error && <p className="error-text">{error}</p>}
      <div className="field-row">
        <button className="btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Enregistrement…" : "Enregistrer l'évaluation à froid"}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={submitting}>
          Annuler
        </button>
      </div>
    </form>
  );
}
