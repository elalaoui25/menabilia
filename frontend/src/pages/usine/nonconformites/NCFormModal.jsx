import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { SOURCE_LABELS, SEVERITY_LABELS } from "./ncLabels";

export function NCFormModal({ defaultSource, defaultReferenceLabel, onClose, onCreated }) {
  const { token } = useAuth();
  const [source, setSource] = useState(defaultSource || "AUTRE");
  const [referenceLabel, setReferenceLabel] = useState(defaultReferenceLabel || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("MINEURE");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/non-conformities", {
        method: "POST",
        token,
        body: {
          source,
          referenceLabel: referenceLabel.trim() || undefined,
          title: title.trim(),
          description: description.trim(),
          severity,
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
          <h2>Déclarer une non-conformité</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="field-row">
            <label>
              Origine
              <select value={source} onChange={(e) => setSource(e.target.value)}>
                {Object.entries(SOURCE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label>
              Sévérité
              <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
                {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Référence (lot, réception, équipement…)
            <input value={referenceLabel} onChange={(e) => setReferenceLabel(e.target.value)} />
          </label>

          <label>
            Titre
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>

          <label>
            Description
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Déclarer la non-conformité"}
          </button>
        </form>
      </div>
    </div>
  );
}
