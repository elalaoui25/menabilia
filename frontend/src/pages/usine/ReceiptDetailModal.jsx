import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { categoryLabel } from "./receptionCategories";
import { RECEIPT_STATUSES, statusLabel } from "./receiptStatus";
import { SampleFormModal } from "./echantillonnage/SampleFormModal";
import { SampleDetailModal } from "./echantillonnage/SampleDetailModal";
import { CONFORMITY_LABELS, CONFORMITY_BADGE } from "./echantillonnage/sampleLabels";
import { FileAttachButton } from "../../components/FileAttachButton";

export function ReceiptDetailModal({ receiptId, canEdit, onClose, onChanged }) {
  const { token } = useAuth();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [observation, setObservation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [samples, setSamples] = useState([]);
  const [showSampleForm, setShowSampleForm] = useState(false);
  const [selectedSampleId, setSelectedSampleId] = useState(null);

  const selectedSample = samples.find((s) => s.id === selectedSampleId) || null;

  async function loadReceipt() {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest(`/material-receipts/${receiptId}`, { token });
      setReceipt(data.receipt);
      setNewStatus(data.receipt.status);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadSamples() {
    try {
      const data = await apiRequest(`/sampling?materialReceiptId=${receiptId}`, { token });
      setSamples(data.samples);
    } catch {
      // silent — samples are a secondary section here
    }
  }

  useEffect(() => {
    loadReceipt();
    loadSamples();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receiptId]);

  async function handleStatusChange(e) {
    e.preventDefault();
    setError("");

    if (newStatus === receipt.status) {
      setError("Choisis un statut différent du statut actuel.");
      return;
    }
    if (!observation.trim()) {
      setError("Une observation est requise pour valider le changement de statut.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(`/material-receipts/${receiptId}/status`, {
        method: "PATCH",
        token,
        body: { status: newStatus, observation: observation.trim() },
      });
      setObservation("");
      await loadReceipt();
      onChanged?.();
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
          <h2>Fiche de réception</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {loading ? (
          <p>Chargement…</p>
        ) : !receipt ? (
          <p className="error-text">{error || "Réception introuvable."}</p>
        ) : (
          <>
            <div className="detail-grid">
              <div><span className="detail-label">Catégorie</span>{categoryLabel(receipt.category)}</div>
              <div><span className="detail-label">Produit</span>{receipt.productName}</div>
              <div><span className="detail-label">Fournisseur</span>{receipt.supplier}</div>
              <div><span className="detail-label">Quantité</span>{receipt.quantity} {receipt.unit}</div>
              <div><span className="detail-label">N° de lot</span>{receipt.lotNumber || "—"}</div>
              <div><span className="detail-label">N° bon de livraison</span>{receipt.deliveryNote || "—"}</div>
              <div><span className="detail-label">Date de réception</span>{new Date(receipt.receivedAt).toLocaleDateString("fr-FR")}</div>
              <div><span className="detail-label">Date de péremption</span>{receipt.expiryDate ? new Date(receipt.expiryDate).toLocaleDateString("fr-FR") : "—"}</div>
              <div><span className="detail-label">Réceptionné par</span>{receipt.receivedByName}</div>
              <div><span className="detail-label">Conformité</span>{receipt.isConform ? "Conforme" : "Non conforme"}</div>
              <div>
                <span className="detail-label">Statut actuel</span>
                <span className={`status-badge status-${receipt.status.toLowerCase()}`}>
                  {statusLabel(receipt.status)}
                </span>
              </div>
            </div>

            {receipt.notes && (
              <div className="detail-notes">
                <span className="detail-label">Observations à la réception</span>
                <p>{receipt.notes}</p>
              </div>
            )}

            {canEdit && (
              <label>
                Analyse / fiche technique du produit
                <FileAttachButton
                  uploadUrl={`/material-receipts/${receipt.id}/technical-file`}
                  currentFileName={receipt.technicalFile}
                  fileName={receipt.technicalFileOriginalName}
                  label="Joindre une analyse / fiche technique"
                  onUploaded={(data) => setReceipt(data.receipt)}
                />
              </label>
            )}

            <div className="status-history">
              <h3>Échantillonnage</h3>
              {samples.length === 0 ? (
                <p className="detail-muted">Aucun échantillon prélevé sur cette fiche.</p>
              ) : (
                <ul>
                  {samples.map((s) => (
                    <li key={s.id} className="clickable-history-item" onClick={() => setSelectedSampleId(s.id)}>
                      <div className="status-history-line">
                        <span className={`status-badge ${CONFORMITY_BADGE[s.conformity]}`}>{CONFORMITY_LABELS[s.conformity]}</span>
                        <span className="detail-muted">
                          {new Date(s.analyzedAt).toLocaleDateString("fr-FR")} — {s.analyzedByName}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {canEdit && (
                <button type="button" className="btn-status btn-status-valide" style={{ marginTop: "0.6rem" }} onClick={() => setShowSampleForm(true)}>
                  Échantillon
                </button>
              )}
            </div>

            {canEdit && (
              <form className="stacked-form status-change-form" onSubmit={handleStatusChange}>
                <h3>Changer le statut</h3>
                <label>
                  Nouveau statut
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                    {RECEIPT_STATUSES.map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Observation (obligatoire pour valider le changement)
                  <textarea
                    rows={3}
                    value={observation}
                    onChange={(e) => setObservation(e.target.value)}
                  />
                </label>
                {error && <p className="error-text">{error}</p>}
                <button className="btn-primary" type="submit" disabled={submitting}>
                  {submitting ? "Validation…" : "Valider le changement de statut"}
                </button>
              </form>
            )}

            <div className="status-history">
              <h3>Historique</h3>
              {receipt.statusHistory?.length ? (
                <ul>
                  {receipt.statusHistory.map((h) => (
                    <li key={h.id}>
                      <div className="status-history-line">
                        <span className={`status-badge status-${h.toStatus.toLowerCase()}`}>
                          {statusLabel(h.toStatus)}
                        </span>
                        <span className="detail-muted">
                          {new Date(h.changedAt).toLocaleString("fr-FR")} — {h.changedBy ? `${h.changedBy.firstName} ${h.changedBy.lastName}` : "—"}
                        </span>
                      </div>
                      {h.observation && <p className="status-history-obs">{h.observation}</p>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Aucun historique.</p>
              )}
            </div>
          </>
        )}
      </div>

      {showSampleForm && receipt && (
        <SampleFormModal
          receipt={receipt}
          onClose={() => setShowSampleForm(false)}
          onCreated={() => {
            setShowSampleForm(false);
            loadSamples();
          }}
        />
      )}

      {selectedSample && (
        <SampleDetailModal sample={selectedSample} onClose={() => setSelectedSampleId(null)} />
      )}
    </div>
  );
}
