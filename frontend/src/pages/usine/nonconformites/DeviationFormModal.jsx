import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

const today = () => new Date().toISOString().slice(0, 10);

export function DeviationFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [title, setTitle] = useState("");
  const [scope, setScope] = useState("");
  const [description, setDescription] = useState("");
  const [justification, setJustification] = useState("");
  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState(today());
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/deviations", {
        method: "POST",
        token,
        body: {
          title: title.trim(),
          scope: scope.trim() || undefined,
          description: description.trim(),
          justification: justification.trim(),
          startDate,
          endDate,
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
          <h2>Demander une déviation</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Titre
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>

          <label>
            Opération / lot concerné
            <input value={scope} onChange={(e) => setScope(e.target.value)} placeholder="ex. Lot 2026-045, étape mélange" />
          </label>

          <label>
            Écart demandé
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Quelle exigence spécifiée ne sera pas respectée, et comment" />
          </label>

          <label>
            Justification
            <textarea rows={2} value={justification} onChange={(e) => setJustification(e.target.value)} required placeholder="Données suffisantes justifiant que cet écart est acceptable" />
          </label>

          <div className="field-row">
            <label>
              Début
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </label>
            <label>
              Fin
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            </label>
          </div>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Soumettre la demande"}
          </button>
        </form>
      </div>
    </div>
  );
}
