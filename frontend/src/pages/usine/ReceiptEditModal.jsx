import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { RECEPTION_CATEGORIES } from "./receptionCategories";
import { FileAttachButton } from "../../components/FileAttachButton";
import { SampleFormModal } from "./echantillonnage/SampleFormModal";
import { SampleDetailModal } from "./echantillonnage/SampleDetailModal";
import { CONFORMITY_LABELS, CONFORMITY_BADGE } from "./echantillonnage/sampleLabels";

function toDateInput(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

export function ReceiptEditModal({ receipt, onClose, onSaved, onDeleted }) {
  const { token } = useAuth();
  const [samples, setSamples] = useState([]);
  const [showSampleForm, setShowSampleForm] = useState(false);
  const [selectedSampleId, setSelectedSampleId] = useState(null);
  const selectedSample = samples.find((s) => s.id === selectedSampleId) || null;

  async function loadSamples() {
    try {
      const data = await apiRequest(`/sampling?materialReceiptId=${receipt.id}`, { token });
      setSamples(data.samples);
    } catch {
      // silent — samples are a secondary section here
    }
  }

  useEffect(() => {
    loadSamples();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receipt.id]);
  const [form, setForm] = useState({
    category: receipt.category,
    productName: receipt.productName,
    supplier: receipt.supplier,
    quantity: receipt.quantity,
    unit: receipt.unit,
    lotNumber: receipt.lotNumber || "",
    deliveryNote: receipt.deliveryNote || "",
    receivedAt: toDateInput(receipt.receivedAt),
    expiryDate: toDateInput(receipt.expiryDate),
    receivedByName: receipt.receivedByName,
    isConform: receipt.isConform,
    notes: receipt.notes || "",
  });
  const [certificateFile, setCertificateFile] = useState(receipt.certificateFile);
  const [certificateOriginalName, setCertificateOriginalName] = useState(receipt.certificateOriginalName);
  const [technicalFile, setTechnicalFile] = useState(receipt.technicalFile);
  const [technicalFileOriginalName, setTechnicalFileOriginalName] = useState(receipt.technicalFileOriginalName);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiRequest(`/material-receipts/${receipt.id}`, {
        method: "PATCH",
        token,
        body: {
          category: form.category,
          productName: form.productName,
          supplier: form.supplier,
          quantity: Number(form.quantity),
          unit: form.unit,
          lotNumber: form.lotNumber || undefined,
          deliveryNote: form.deliveryNote || undefined,
          receivedAt: form.receivedAt,
          expiryDate: form.expiryDate || undefined,
          receivedByName: form.receivedByName,
          isConform: form.isConform,
          notes: form.notes || undefined,
        },
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Supprimer définitivement cette réception ? Cette action est irréversible.")) {
      return;
    }
    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/material-receipts/${receipt.id}`, { method: "DELETE", token });
      onDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Modifier la réception</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSave} className="stacked-form">
          <label>
            Catégorie
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {RECEPTION_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </label>

          <label>
            Désignation du produit
            <input value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} required />
          </label>

          <label>
            Fournisseur
            <input value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} required />
          </label>

          <div className="field-row">
            <label>
              Quantité
              <input type="number" step="any" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
            </label>
            <label>
              Unité
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required>
                <option value="">— Choisir —</option>
                <option value="kg">kg</option>
                <option value="litre">litre</option>
                <option value="unité">unité</option>
              </select>
            </label>
          </div>

          <div className="field-row">
            <label>
              N° de lot
              <input value={form.lotNumber} onChange={(e) => setForm({ ...form, lotNumber: e.target.value })} />
            </label>
            <label>
              N° bon de livraison
              <input value={form.deliveryNote} onChange={(e) => setForm({ ...form, deliveryNote: e.target.value })} />
            </label>
          </div>

          <div className="field-row">
            <label>
              Date de réception
              <input type="date" value={form.receivedAt} onChange={(e) => setForm({ ...form, receivedAt: e.target.value })} required />
            </label>
            <label>
              Date de péremption
              <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
            </label>
          </div>

          <label>
            Réceptionné par
            <input value={form.receivedByName} onChange={(e) => setForm({ ...form, receivedByName: e.target.value })} required />
          </label>

          <label className="checkbox-line">
            <input type="checkbox" checked={form.isConform} onChange={(e) => setForm({ ...form, isConform: e.target.checked })} />
            Conforme au contrôle réception
          </label>

          <label>
            Observations
            <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>

          <label>
            Certificat fournisseur
            <FileAttachButton
              uploadUrl={`/material-receipts/${receipt.id}/certificate`}
              currentFileName={certificateFile}
              fileName={certificateOriginalName}
              label="Joindre le certificat"
              onUploaded={(data) => {
                setCertificateFile(data.receipt.certificateFile);
                setCertificateOriginalName(data.receipt.certificateOriginalName);
              }}
            />
          </label>

          <label>
            Analyse / fiche technique du produit
            <FileAttachButton
              uploadUrl={`/material-receipts/${receipt.id}/technical-file`}
              currentFileName={technicalFile}
              fileName={technicalFileOriginalName}
              label="Joindre une analyse / fiche technique"
              onUploaded={(data) => {
                setTechnicalFile(data.receipt.technicalFile);
                setTechnicalFileOriginalName(data.receipt.technicalFileOriginalName);
              }}
            />
          </label>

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
            <button type="button" className="btn-status btn-status-valide" style={{ marginTop: "0.6rem" }} onClick={() => setShowSampleForm(true)}>
              Échantillon
            </button>
          </div>

          {error && <p className="error-text">{error}</p>}

          <div className="field-row">
            <button className="btn-primary" type="submit" disabled={saving || deleting}>
              {saving ? "Enregistrement…" : "Enregistrer les modifications"}
            </button>
            <button
              type="button"
              className="btn-status btn-status-refuse"
              disabled={saving || deleting}
              onClick={handleDelete}
            >
              {deleting ? "Suppression…" : "Supprimer la réception"}
            </button>
          </div>
        </form>
      </div>

      {showSampleForm && (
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
