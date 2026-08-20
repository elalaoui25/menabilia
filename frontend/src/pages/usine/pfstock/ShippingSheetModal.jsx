export function ShippingSheetModal({ entry, withdrawal, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Fiche d'envoi</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <div className="detail-grid">
          <div><span className="detail-label">Produit</span>{entry.productName}</div>
          <div><span className="detail-label">N° de lot</span>{entry.lotNumber}</div>
          <div><span className="detail-label">Contenance</span>{entry.packaging || "—"}</div>
          <div><span className="detail-label">DLC</span>{entry.expiryDate ? new Date(entry.expiryDate).toLocaleDateString("fr-FR") : "—"}</div>
          <div><span className="detail-label">Quantité expédiée</span>{withdrawal.quantity}</div>
          <div><span className="detail-label">Destination</span>{withdrawal.destination || "—"}</div>
          <div><span className="detail-label">Nom du livreur</span>{withdrawal.driverName || "—"}</div>
          <div><span className="detail-label">Matricule voiture</span>{withdrawal.vehiclePlate || "—"}</div>
          <div>
            <span className="detail-label">Étiquetage conforme</span>
            <span className={`status-badge status-${withdrawal.labelingConform ? "valide" : "refuse"}`}>
              {withdrawal.labelingConform ? "Conforme" : "Non conforme"}
            </span>
          </div>
          <div>
            <span className="detail-label">Emballage conforme</span>
            <span className={`status-badge status-${withdrawal.packagingConform ? "valide" : "refuse"}`}>
              {withdrawal.packagingConform ? "Conforme" : "Non conforme"}
            </span>
          </div>
          <div><span className="detail-label">Date d'envoi</span>{new Date(withdrawal.withdrawnAt).toLocaleString("fr-FR")}</div>
          <div><span className="detail-label">Expédié par</span>{withdrawal.withdrawnBy ? `${withdrawal.withdrawnBy.firstName} ${withdrawal.withdrawnBy.lastName}` : "—"}</div>
        </div>

        {withdrawal.reason && (
          <div className="detail-notes">
            <span className="detail-label">Observations</span>
            <p>{withdrawal.reason}</p>
          </div>
        )}
      </div>
    </div>
  );
}
