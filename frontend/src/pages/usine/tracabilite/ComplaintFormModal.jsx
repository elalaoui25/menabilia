import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function ComplaintFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [batches, setBatches] = useState([]);
  const [productionBatchId, setProductionBatchId] = useState("");
  const [productName, setProductName] = useState("");
  const [clientName, setClientName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [description, setDescription] = useState("");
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
    setSubmitting(true);
    try {
      await apiRequest("/reclamations/complaints", {
        method: "POST",
        token,
        body: {
          productionBatchId: productionBatchId ? Number(productionBatchId) : undefined,
          productName: productionBatchId ? undefined : productName.trim() || undefined,
          clientName: clientName.trim(),
          contactInfo: contactInfo.trim() || undefined,
          description: description.trim(),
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
          <h2>Enregistrer une réclamation</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Lot concerné (si connu)
            <select value={productionBatchId} onChange={(e) => setProductionBatchId(e.target.value)}>
              <option value="">— Lot non identifié —</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.lotNumber} — {b.productName}</option>
              ))}
            </select>
          </label>

          {!productionBatchId && (
            <label>
              Produit concerné
              <input value={productName} onChange={(e) => setProductName(e.target.value)} />
            </label>
          )}

          <div className="field-row">
            <label>
              Client
              <input value={clientName} onChange={(e) => setClientName(e.target.value)} required />
            </label>
            <label>
              Coordonnées
              <input value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} placeholder="téléphone, email…" />
            </label>
          </div>

          <label>
            Nature de la réclamation
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Enregistrer la réclamation"}
          </button>
        </form>
      </div>
    </div>
  );
}
