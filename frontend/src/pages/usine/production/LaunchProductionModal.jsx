import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

const today = () => new Date().toISOString().slice(0, 10);

const emptyBatch = {
  lotNumber: "",
  startDate: today(),
  productName: "",
  expiryDate: "",
  plannedQuantity: "",
  unitsCount: "",
};

function emptyMaterialLine() {
  return { key: crypto.randomUUID(), stockEntryId: "", quantity: "" };
}

export function LaunchProductionModal({ onClose, onLaunched }) {
  const { token } = useAuth();
  const [batch, setBatch] = useState(emptyBatch);
  const [materials, setMaterials] = useState([emptyMaterialLine()]);
  const [stockEntries, setStockEntries] = useState([]);
  const [loadingStock, setLoadingStock] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadStock() {
      setLoadingStock(true);
      try {
        const data = await apiRequest("/stock/entries", { token });
        setStockEntries(data.entries.filter((e) => e.remaining > 0));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingStock(false);
      }
    }
    loadStock();
  }, [token]);

  function updateMaterial(key, field, value) {
    setMaterials((lines) => lines.map((l) => (l.key === key ? { ...l, [field]: value } : l)));
  }

  function addMaterialLine() {
    setMaterials((lines) => [...lines, emptyMaterialLine()]);
  }

  function removeMaterialLine(key) {
    setMaterials((lines) => lines.filter((l) => l.key !== key));
  }

  function entryFor(id) {
    return stockEntries.find((e) => String(e.id) === String(id));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const materialLines = materials
      .filter((l) => l.stockEntryId && l.quantity)
      .map((l) => ({ stockEntryId: Number(l.stockEntryId), quantity: Number(l.quantity) }));

    for (const line of materialLines) {
      const entry = entryFor(line.stockEntryId);
      if (entry && line.quantity > entry.remaining) {
        setError(`Quantité insuffisante en stock pour ${entry.productName} (disponible : ${entry.remaining} ${entry.unit})`);
        return;
      }
    }

    const payload = {
      lotNumber: batch.lotNumber,
      startDate: batch.startDate,
      productName: batch.productName,
      materials: materialLines,
      ...(batch.expiryDate && { expiryDate: batch.expiryDate }),
      ...(batch.plannedQuantity && { plannedQuantity: Number(batch.plannedQuantity) }),
      ...(batch.unitsCount && { unitsCount: Number(batch.unitsCount) }),
    };

    setSubmitting(true);
    try {
      await apiRequest("/production", { method: "POST", token, body: payload });
      onLaunched();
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
          <h2>Lancement production</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            N° de lot
            <input
              value={batch.lotNumber}
              onChange={(e) => setBatch({ ...batch, lotNumber: e.target.value })}
              required
            />
          </label>

          <p className="detail-muted">La fiche N° sera attribuée automatiquement par le système.</p>

          <label>
            Produit
            <input
              value={batch.productName}
              onChange={(e) => setBatch({ ...batch, productName: e.target.value })}
              required
            />
          </label>

          <div className="field-row">
            <label>
              Date début
              <input
                type="date"
                value={batch.startDate}
                onChange={(e) => setBatch({ ...batch, startDate: e.target.value })}
                required
              />
            </label>
            <label>
              Péremption
              <input
                type="date"
                value={batch.expiryDate}
                onChange={(e) => setBatch({ ...batch, expiryDate: e.target.value })}
              />
            </label>
          </div>

          <div className="field-row">
            <label>
              Qté prévue (kg)
              <input
                type="number"
                step="any"
                min="0"
                value={batch.plannedQuantity}
                onChange={(e) => setBatch({ ...batch, plannedQuantity: e.target.value })}
              />
            </label>
            <label>
              Nombre produit (U)
              <input
                type="number"
                min="0"
                value={batch.unitsCount}
                onChange={(e) => setBatch({ ...batch, unitsCount: e.target.value })}
              />
            </label>
          </div>

          <fieldset>
            <legend>Prélèvement stock — Matières premières / AC utilisées</legend>
            {loadingStock ? (
              <p>Chargement du stock disponible…</p>
            ) : stockEntries.length === 0 ? (
              <p className="detail-muted">Aucun lot disponible en stock.</p>
            ) : (
              materials.map((line) => {
                const entry = entryFor(line.stockEntryId);
                return (
                  <div key={line.key} className="material-line">
                    <select
                      value={line.stockEntryId}
                      onChange={(e) => updateMaterial(line.key, "stockEntryId", e.target.value)}
                    >
                      <option value="">— Choisir une matière —</option>
                      {stockEntries.map((se) => (
                        <option key={se.id} value={se.id}>
                          {se.productName} — Lot {se.lotNumber || "—"} — disponible {se.remaining} {se.unit}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      max={entry?.remaining}
                      placeholder="Quantité"
                      value={line.quantity}
                      onChange={(e) => updateMaterial(line.key, "quantity", e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => removeMaterialLine(line.key)}
                    >
                      Retirer
                    </button>
                  </div>
                );
              })
            )}
            <button type="button" className="btn-outline btn-small" onClick={addMaterialLine}>
              + Ajouter une matière
            </button>
          </fieldset>

          {error && <p className="error-text">{error}</p>}

          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Lancement…" : "Lancer la production"}
          </button>
        </form>
      </div>
    </div>
  );
}
