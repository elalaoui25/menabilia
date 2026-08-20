import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { DEFAULT_CHARACTERISTICS } from "./sampleLabels";

const today = () => new Date().toISOString().slice(0, 10);

const CONFORM_OPTIONS = [
  { value: "", label: "N/A" },
  { value: "true", label: "Conforme" },
  { value: "false", label: "Non conforme" },
];

export function SampleFormModal({ receipt, onClose, onCreated }) {
  const { token, user } = useAuth();
  const [analyzedAt, setAnalyzedAt] = useState(today());
  const [analyzedByName, setAnalyzedByName] = useState(user ? `${user.firstName} ${user.lastName}` : "");
  const [conformity, setConformity] = useState("CONFORME");
  const [observations, setObservations] = useState("");
  const [rows, setRows] = useState(() =>
    DEFAULT_CHARACTERISTICS.map((c) => ({ ...c, result: "", isConform: "" }))
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateRow(index, changes) {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...changes } : r)));
  }

  function addRow() {
    setRows((prev) => [...prev, { parameter: "", specification: "", result: "", isConform: "" }]);
  }

  function removeRow(index) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const characteristics = rows
      .filter((r) => r.parameter.trim() && r.result.trim())
      .map((r) => ({
        parameter: r.parameter.trim(),
        specification: r.specification.trim() || undefined,
        result: r.result.trim(),
        isConform: r.isConform === "" ? undefined : r.isConform === "true",
      }));
    if (characteristics.length === 0) {
      setError("Renseigne au moins une caractéristique.");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest(`/sampling/receipts/${receipt.id}`, {
        method: "POST",
        token,
        body: {
          analyzedAt,
          analyzedByName: analyzedByName.trim(),
          conformity,
          observations: observations.trim() || undefined,
          characteristics,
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
          <h2>Échantillon — Fiche n°{receipt.id}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <p className="detail-muted">
          {receipt.productName} — {receipt.supplier}{receipt.lotNumber ? ` — Lot ${receipt.lotNumber}` : ""}
        </p>

        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="field-row">
            <label>
              Date d'analyse
              <input type="date" value={analyzedAt} onChange={(e) => setAnalyzedAt(e.target.value)} required />
            </label>
            <label>
              Analysé par
              <input value={analyzedByName} onChange={(e) => setAnalyzedByName(e.target.value)} required />
            </label>
          </div>

          <fieldset>
            <legend>Caractéristiques physico-chimiques</legend>
            {rows.map((row, idx) => (
              <div key={idx} style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "flex-end", marginBottom: "0.6rem" }}>
                <label style={{ flex: "1 1 140px" }}>
                  Paramètre
                  <input value={row.parameter} onChange={(e) => updateRow(idx, { parameter: e.target.value })} placeholder="ex. Aspect, pH, Densité" />
                </label>
                <label style={{ flex: "1 1 120px" }}>
                  Spécification
                  <input value={row.specification} onChange={(e) => updateRow(idx, { specification: e.target.value })} placeholder="ex. 2.0 - 3.0" />
                </label>
                <label style={{ flex: "1 1 140px" }}>
                  Résultat observé
                  <input value={row.result} onChange={(e) => updateRow(idx, { result: e.target.value })} />
                </label>
                <label style={{ flex: "1 1 130px" }}>
                  Conformité
                  <select value={row.isConform} onChange={(e) => updateRow(idx, { isConform: e.target.value })}>
                    {CONFORM_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn-link" onClick={() => removeRow(idx)}>Retirer</button>
              </div>
            ))}
            <button type="button" className="btn-link" onClick={addRow}>+ Ajouter une caractéristique</button>
          </fieldset>

          <label>
            Conclusion de l'analyse
            <select value={conformity} onChange={(e) => setConformity(e.target.value)}>
              <option value="CONFORME">Conforme</option>
              <option value="NON_CONFORME">Non conforme</option>
            </select>
          </label>

          <label>
            Observations
            <textarea rows={2} value={observations} onChange={(e) => setObservations(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Enregistrer l'analyse d'échantillon"}
          </button>
        </form>
      </div>
    </div>
  );
}
