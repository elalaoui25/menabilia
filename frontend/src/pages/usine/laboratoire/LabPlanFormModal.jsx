import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function LabPlanFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [batches, setBatches] = useState([]);
  const [productionBatchId, setProductionBatchId] = useState("");
  const [parameter, setParameter] = useState("");
  const [specification, setSpecification] = useState("");
  const [method, setMethod] = useState("");
  const [sampleSize, setSampleSize] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest("/production", { token })
      .then((data) => setBatches(data.batches))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!productionBatchId) {
      setError("Sélectionne un lot de production.");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/lab/plans", {
        method: "POST",
        token,
        body: {
          productionBatchId: Number(productionBatchId),
          parameter: parameter.trim(),
          specification: specification.trim(),
          method: method.trim() || undefined,
          sampleSize: sampleSize.trim() || undefined,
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
          <h2>Nouveau plan d'échantillonnage</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Lot de production
            <select value={productionBatchId} onChange={(e) => setProductionBatchId(e.target.value)} required>
              <option value="">— Choisir —</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.lotNumber} — {b.productName}</option>
              ))}
            </select>
          </label>

          <label>
            Paramètre à contrôler
            <input placeholder="ex: pH, viscosité, dénombrement microbien…" value={parameter} onChange={(e) => setParameter(e.target.value)} required />
          </label>

          <label>
            Spécification
            <input placeholder="ex: 5.5 - 6.5" value={specification} onChange={(e) => setSpecification(e.target.value)} required />
          </label>

          <div className="field-row">
            <label>
              Méthode
              <input value={method} onChange={(e) => setMethod(e.target.value)} />
            </label>
            <label>
              Taille de l'échantillon
              <input value={sampleSize} onChange={(e) => setSampleSize(e.target.value)} />
            </label>
          </div>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Créer le plan"}
          </button>
        </form>
      </div>
    </div>
  );
}
