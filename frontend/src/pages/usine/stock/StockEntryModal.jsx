import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { categoryLabel } from "../receptionCategories";

export function StockEntryModal({ entry, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleWithdraw(e) {
    e.preventDefault();
    setError("");

    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setError("Indique une quantité valide.");
      return;
    }
    if (qty > entry.remaining) {
      setError(`Quantité disponible insuffisante (stock réel : ${entry.remaining} ${entry.unit})`);
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(`/stock/entries/${entry.id}/withdrawals`, {
        method: "POST",
        token,
        body: { quantity: qty, reason: reason.trim() || undefined },
      });
      setQuantity("");
      setReason("");
      onChanged();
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
          <h2>Lot en stock</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Catégorie</span>{categoryLabel(entry.category)}</div>
          <div><span className="detail-label">Produit</span>{entry.productName}</div>
          <div><span className="detail-label">Fournisseur</span>{entry.supplier}</div>
          <div><span className="detail-label">Lot</span>{entry.lotNumber || "—"}</div>
          <div><span className="detail-label">Quantité entrée</span>{entry.quantity} {entry.unit}</div>
          <div><span className="detail-label">Stock réel</span>{entry.remaining} {entry.unit}</div>
        </div>

        {canEdit && (
          <form className="stacked-form status-change-form" onSubmit={handleWithdraw}>
            <h3>Nouveau prélèvement</h3>
            <div className="field-row">
              <label>
                Quantité prélevée
                <input
                  type="number"
                  step="any"
                  min="0"
                  max={entry.remaining}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </label>
              <label>
                Motif
                <input value={reason} onChange={(e) => setReason(e.target.value)} />
              </label>
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer le prélèvement"}
            </button>
          </form>
        )}

        <div className="status-history">
          <h3>Historique des prélèvements</h3>
          {entry.withdrawals.length === 0 ? (
            <p>Aucun prélèvement enregistré.</p>
          ) : (
            <ul>
              {entry.withdrawals.map((w) => (
                <li key={w.id}>
                  <div className="status-history-line">
                    <span className="status-badge status-quarantaine">
                      -{w.quantity} {entry.unit}
                    </span>
                    <span className="detail-muted">
                      {new Date(w.withdrawnAt).toLocaleString("fr-FR")} — {w.withdrawnBy ? `${w.withdrawnBy.firstName} ${w.withdrawnBy.lastName}` : "—"}
                    </span>
                  </div>
                  {w.reason && <p className="status-history-obs">{w.reason}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
