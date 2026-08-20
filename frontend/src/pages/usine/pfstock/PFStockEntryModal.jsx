import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { ShippingSheetModal } from "./ShippingSheetModal";

export function PFStockEntryModal({ entry, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [quantity, setQuantity] = useState("");
  const [destination, setDestination] = useState("");
  const [driverName, setDriverName] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [labelingConform, setLabelingConform] = useState(true);
  const [packagingConform, setPackagingConform] = useState(true);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedWithdrawalId, setSelectedWithdrawalId] = useState(null);

  async function handleWithdraw(e) {
    e.preventDefault();
    setError("");

    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setError("Indique une quantité valide.");
      return;
    }
    if (qty > entry.remaining) {
      setError(`Quantité disponible insuffisante (stock réel : ${entry.remaining})`);
      return;
    }
    if (!destination.trim()) {
      setError("Indique une destination.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(`/pf-stock/entries/${entry.id}/withdrawals`, {
        method: "POST",
        token,
        body: {
          quantity: qty,
          destination: destination.trim(),
          driverName: driverName.trim() || undefined,
          vehiclePlate: vehiclePlate.trim() || undefined,
          labelingConform,
          packagingConform,
          reason: reason.trim() || undefined,
        },
      });
      setQuantity("");
      setDestination("");
      setDriverName("");
      setVehiclePlate("");
      setLabelingConform(true);
      setPackagingConform(true);
      setReason("");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const selectedWithdrawal = entry.withdrawals.find((w) => w.id === selectedWithdrawalId);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Produit fini en stock</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Produit</span>{entry.productName}</div>
          <div><span className="detail-label">Lot</span>{entry.lotNumber}</div>
          <div><span className="detail-label">Contenance</span>{entry.packaging || "—"}</div>
          <div><span className="detail-label">DLC</span>{entry.expiryDate ? new Date(entry.expiryDate).toLocaleDateString("fr-FR") : "—"}</div>
          <div><span className="detail-label">Quantité entrée</span>{entry.quantity}</div>
          <div><span className="detail-label">Stock réel</span>{entry.remaining}</div>
        </div>

        {canEdit && (
          <form className="stacked-form status-change-form" onSubmit={handleWithdraw}>
            <h3>Nouvelle sortie de stock</h3>
            <div className="field-row">
              <label>
                Quantité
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
                Destination
                <input placeholder="ex: Client X, Dépôt central…" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </label>
            </div>

            <div className="field-row">
              <label>
                Nom du livreur
                <input placeholder="ex: Mohamed A." value={driverName} onChange={(e) => setDriverName(e.target.value)} />
              </label>
              <label>
                Matricule voiture
                <input placeholder="ex: 12345-A-6" value={vehiclePlate} onChange={(e) => setVehiclePlate(e.target.value)} />
              </label>
            </div>

            <label className="checkbox-line">
              <input type="checkbox" checked={labelingConform} onChange={(e) => setLabelingConform(e.target.checked)} />
              Étiquetage conforme
            </label>
            <label className="checkbox-line">
              <input type="checkbox" checked={packagingConform} onChange={(e) => setPackagingConform(e.target.checked)} />
              Emballage conforme
            </label>

            <label>
              Observations
              <input placeholder="ex: n° bon de livraison, remarques…" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>

            {error && <p className="error-text">{error}</p>}
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Enregistrer la sortie"}
            </button>
          </form>
        )}

        <div className="status-history">
          <h3>Historique des sorties — fiches d'envoi</h3>
          {entry.withdrawals.length === 0 ? (
            <p>Aucune sortie enregistrée.</p>
          ) : (
            <ul>
              {entry.withdrawals.map((w) => (
                <li key={w.id} className="clickable-history-item" onClick={() => setSelectedWithdrawalId(w.id)}>
                  <div className="status-history-line">
                    <span className="status-badge status-quarantaine">-{w.quantity}</span>
                    <span className="detail-muted">
                      {new Date(w.withdrawnAt).toLocaleString("fr-FR")} — {w.withdrawnBy ? `${w.withdrawnBy.firstName} ${w.withdrawnBy.lastName}` : "—"}
                    </span>
                  </div>
                  {w.destination && <p className="status-history-obs">→ {w.destination}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {selectedWithdrawal && (
        <ShippingSheetModal
          entry={entry}
          withdrawal={selectedWithdrawal}
          onClose={() => setSelectedWithdrawalId(null)}
        />
      )}
    </div>
  );
}
