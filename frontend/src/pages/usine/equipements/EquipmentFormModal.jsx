import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function EquipmentFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [name, setName] = useState("");
  const [reference, setReference] = useState("");
  const [code, setCode] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/equipment", {
        method: "POST",
        token,
        body: {
          name: name.trim(),
          reference: reference.trim() || undefined,
          code: code.trim() || undefined,
          location: location.trim() || undefined,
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
          <h2>Ajouter un équipement</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Nom du matériel
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>

          <div className="field-row">
            <label>
              Référence
              <input value={reference} onChange={(e) => setReference(e.target.value)} />
            </label>
            <label>
              Code
              <input value={code} onChange={(e) => setCode(e.target.value)} />
            </label>
          </div>

          <label>
            Emplacement
            <input value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Ajouter l'équipement"}
          </button>
        </form>
      </div>
    </div>
  );
}
