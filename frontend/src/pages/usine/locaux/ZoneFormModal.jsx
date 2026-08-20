import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function ZoneFormModal({ zone, onClose, onSaved }) {
  const { token } = useAuth();
  const [name, setName] = useState(zone?.name || "");
  const [description, setDescription] = useState(zone?.description || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const body = { name: name.trim(), description: description.trim() || undefined };
      if (zone) {
        await apiRequest(`/locaux/zones/${zone.id}`, { method: "PATCH", token, body });
      } else {
        await apiRequest("/locaux/zones", { method: "POST", token, body });
      }
      onSaved();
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
          <h2>{zone ? "Modifier la zone" : "Ajouter une zone"}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Nom de la zone
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex. Zone fabrication, Stockage MP, Réception…" required />
          </label>

          <label>
            Description
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : zone ? "Enregistrer" : "Ajouter la zone"}
          </button>
        </form>
      </div>
    </div>
  );
}
