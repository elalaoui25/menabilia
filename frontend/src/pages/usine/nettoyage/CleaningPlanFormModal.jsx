import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function CleaningPlanFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [designation, setDesignation] = useState("");
  const [targetType, setTargetType] = useState("MATERIEL");
  const [location, setLocation] = useState("");
  const [product, setProduct] = useState("");
  const [frequency, setFrequency] = useState("QUOTIDIENNE");
  const [instructions, setInstructions] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/cleaning/plans", {
        method: "POST",
        token,
        body: {
          designation: designation.trim(),
          targetType,
          location: location.trim() || undefined,
          product: product.trim(),
          frequency,
          instructions: instructions.trim() || undefined,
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
          <h2>Ajouter un plan de nettoyage</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Désignation (matériel ou surface)
            <input value={designation} onChange={(e) => setDesignation(e.target.value)} required />
          </label>

          <div className="field-row">
            <label>
              Type
              <select value={targetType} onChange={(e) => setTargetType(e.target.value)}>
                <option value="MATERIEL">Matériel</option>
                <option value="SURFACE">Surface</option>
              </select>
            </label>
            <label>
              Emplacement
              <input value={location} onChange={(e) => setLocation(e.target.value)} />
            </label>
          </div>

          <div className="field-row">
            <label>
              Produit de nettoyage/désinfection
              <input value={product} onChange={(e) => setProduct(e.target.value)} required />
            </label>
            <label>
              Fréquence
              <select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                <option value="QUOTIDIENNE">Quotidienne</option>
                <option value="HEBDOMADAIRE">Hebdomadaire</option>
                <option value="MENSUELLE">Mensuelle</option>
                <option value="TRIMESTRIELLE">Trimestrielle</option>
                <option value="ANNUELLE">Annuelle</option>
              </select>
            </label>
          </div>

          <label>
            Mode opératoire (optionnel)
            <textarea rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Ajouter le plan"}
          </button>
        </form>
      </div>
    </div>
  );
}
