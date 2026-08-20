import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function ChangeFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [title, setTitle] = useState("");
  const [impactedAreas, setImpactedAreas] = useState("");
  const [description, setDescription] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/changes", {
        method: "POST",
        token,
        body: {
          title: title.trim(),
          impactedAreas: impactedAreas.trim() || undefined,
          description: description.trim(),
          reason: reason.trim() || undefined,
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
          <h2>Demander une modification</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Titre
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>

          <label>
            Domaines impactés
            <input value={impactedAreas} onChange={(e) => setImpactedAreas(e.target.value)} placeholder="ex. formule, procédé, fournisseur, équipement" />
          </label>

          <label>
            Description du changement
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </label>

          <label>
            Justification
            <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Soumettre la demande"}
          </button>
        </form>
      </div>
    </div>
  );
}
