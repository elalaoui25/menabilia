import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function DeviceFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [name, setName] = useState("");
  const [reference, setReference] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [location, setLocation] = useState("");
  const [frequency, setFrequency] = useState("12");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/devices", {
        method: "POST",
        token,
        body: {
          name: name.trim(),
          reference: reference.trim() || undefined,
          serialNumber: serialNumber.trim() || undefined,
          location: location.trim() || undefined,
          calibrationFrequencyMonths: Number(frequency),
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
          <h2>Ajouter un appareil</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Nom de l'appareil
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>

          <div className="field-row">
            <label>
              Référence / modèle
              <input value={reference} onChange={(e) => setReference(e.target.value)} />
            </label>
            <label>
              N° de série
              <input value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} />
            </label>
          </div>

          <div className="field-row">
            <label>
              Emplacement
              <input value={location} onChange={(e) => setLocation(e.target.value)} />
            </label>
            <label>
              Fréquence d'étalonnage (mois)
              <input type="number" min="1" value={frequency} onChange={(e) => setFrequency(e.target.value)} required />
            </label>
          </div>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Ajouter l'appareil"}
          </button>
        </form>
      </div>
    </div>
  );
}
