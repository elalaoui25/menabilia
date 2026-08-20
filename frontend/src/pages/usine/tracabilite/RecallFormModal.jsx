import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function RecallFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [batches, setBatches] = useState([]);
  const [productionBatchId, setProductionBatchId] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest("/production", { token })
      .then((data) => setBatches(data.batches))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!productionBatchId) {
      setError("Choisis le lot à rappeler");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/reclamations/recalls", {
        method: "POST",
        token,
        body: { productionBatchId: Number(productionBatchId), reason: reason.trim() },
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
          <h2>Déclencher un rappel de lot</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Lot à rappeler
            <select value={productionBatchId} onChange={(e) => setProductionBatchId(e.target.value)} required>
              <option value="">— Choisir un lot —</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.lotNumber} — {b.productName}</option>
              ))}
            </select>
          </label>

          <label>
            Motif du rappel
            <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} required />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Déclencher le rappel"}
          </button>
        </form>
      </div>
    </div>
  );
}
