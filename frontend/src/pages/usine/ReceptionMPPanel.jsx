import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { RECEPTION_CATEGORIES } from "./receptionCategories";
import { RECEIPT_STATUSES } from "./receiptStatus";
import { FileAttachButton } from "../../components/FileAttachButton";
import { SampleFormModal } from "./echantillonnage/SampleFormModal";

const today = () => new Date().toISOString().slice(0, 10);

function makeEmptyForm(defaultReceivedByName) {
  return {
    category: "CHIMIQUE",
    productName: "",
    supplier: "",
    quantity: "",
    unit: "",
    lotNumber: "",
    deliveryNote: "",
    receivedAt: today(),
    receivedByName: defaultReceivedByName,
    expiryDate: "",
    isConform: true,
    status: "EN_ATTENTE",
    notes: "",
  };
}

export function ReceptionMPPanel({ canEdit }) {
  const { token, user } = useAuth();
  const defaultReceivedByName = user ? `${user.firstName} ${user.lastName}` : "";
  const [form, setForm] = useState(() => makeEmptyForm(defaultReceivedByName));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createdReceipt, setCreatedReceipt] = useState(null);
  const [showSampleForm, setShowSampleForm] = useState(false);
  const [justCreated, setJustCreated] = useState(false);

  useEffect(() => {
    apiRequest("/material-receipts", { token })
      .then((data) => {
        if (data.receipts?.length) setCreatedReceipt(data.receipts[0]);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreatedReceipt(null);
    setShowSampleForm(false);
    setJustCreated(false);

    const payload = {
      category: form.category,
      productName: form.productName,
      supplier: form.supplier,
      quantity: Number(form.quantity),
      unit: form.unit,
      receivedAt: form.receivedAt,
      receivedByName: form.receivedByName,
      isConform: form.isConform,
      status: form.status,
      ...(form.lotNumber && { lotNumber: form.lotNumber }),
      ...(form.deliveryNote && { deliveryNote: form.deliveryNote }),
      ...(form.expiryDate && { expiryDate: form.expiryDate }),
      ...(form.notes && { notes: form.notes }),
    };

    try {
      const data = await apiRequest("/material-receipts", { method: "POST", token, body: payload });
      setForm(makeEmptyForm(defaultReceivedByName));
      setSuccess("Réception enregistrée. Retrouve-la dans Archive réception.");
      setCreatedReceipt(data.receipt);
      setJustCreated(true);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!canEdit) {
    return (
      <section className="card">
        <h2>Réception MP</h2>
        <p className="detail-muted">Tu n'as pas les droits pour saisir une réception.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Nouvelle réception</h2>
      <form onSubmit={handleCreate} className="stacked-form">
        <label>
          Catégorie
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {RECEPTION_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </label>

        <label>
          Désignation du produit
          <input
            value={form.productName}
            onChange={(e) => setForm({ ...form, productName: e.target.value })}
            required
          />
        </label>

        <label>
          Fournisseur
          <input
            value={form.supplier}
            onChange={(e) => setForm({ ...form, supplier: e.target.value })}
            required
          />
        </label>

        <div className="field-row">
          <label>
            Quantité
            <input
              type="number"
              step="any"
              min="0"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
            />
          </label>
          <label>
            Unité
            <select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              required
            >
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
            <input
              value={form.lotNumber}
              onChange={(e) => setForm({ ...form, lotNumber: e.target.value })}
            />
          </label>
          <label>
            N° bon de livraison
            <input
              value={form.deliveryNote}
              onChange={(e) => setForm({ ...form, deliveryNote: e.target.value })}
            />
          </label>
        </div>

        <div className="field-row">
          <label>
            Date de réception
            <input
              type="date"
              value={form.receivedAt}
              onChange={(e) => setForm({ ...form, receivedAt: e.target.value })}
              required
            />
          </label>
          <label>
            Date de péremption
            <input
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
          </label>
        </div>

        <label>
          Réceptionné par
          <input
            value={form.receivedByName}
            onChange={(e) => setForm({ ...form, receivedByName: e.target.value })}
            required
          />
        </label>

        <label className="checkbox-line">
          <input
            type="checkbox"
            checked={form.isConform}
            onChange={(e) => setForm({ ...form, isConform: e.target.checked })}
          />
          Conforme au contrôle réception
        </label>

        <label>
          Statut
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {RECEIPT_STATUSES.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </label>

        <label>
          Observations
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </label>

        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}
        <button className="btn-primary" type="submit">Enregistrer la réception</button>
      </form>

      {createdReceipt && (
        <div className="status-history">
          <h3>
            {justCreated ? "Fiche créée" : "Dernière fiche de réception"} — {createdReceipt.productName} (n°{createdReceipt.id})
          </h3>
          <p className="detail-muted">
            Fournisseur {createdReceipt.supplier}{createdReceipt.lotNumber ? ` — Lot ${createdReceipt.lotNumber}` : ""}
          </p>

          <label>
            Certificat fournisseur
            <FileAttachButton
              uploadUrl={`/material-receipts/${createdReceipt.id}/certificate`}
              currentFileName={createdReceipt.certificateFile}
              fileName={createdReceipt.certificateOriginalName}
              label="Joindre le certificat"
              onUploaded={(data) => setCreatedReceipt(data.receipt)}
            />
          </label>

          <label>
            Analyse / fiche technique du produit
            <FileAttachButton
              uploadUrl={`/material-receipts/${createdReceipt.id}/technical-file`}
              currentFileName={createdReceipt.technicalFile}
              fileName={createdReceipt.technicalFileOriginalName}
              label="Joindre une analyse / fiche technique"
              onUploaded={(data) => setCreatedReceipt(data.receipt)}
            />
          </label>

          <div className="field-row" style={{ marginTop: "0.6rem" }}>
            <button type="button" className="btn-status btn-status-valide" onClick={() => setShowSampleForm(true)}>
              Échantillon
            </button>
          </div>
        </div>
      )}

      {showSampleForm && createdReceipt && (
        <SampleFormModal
          receipt={createdReceipt}
          onClose={() => setShowSampleForm(false)}
          onCreated={() => {
            setShowSampleForm(false);
            setSuccess("Réception enregistrée. Échantillon analysé et rattaché à la fiche.");
          }}
        />
      )}
    </section>
  );
}
