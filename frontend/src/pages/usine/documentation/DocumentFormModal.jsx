import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function DocumentFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [title, setTitle] = useState("");
  const [reference, setReference] = useState("");
  const [version, setVersion] = useState("1.0");
  const [category, setCategory] = useState("");
  const [approvedBy, setApprovedBy] = useState("");
  const [approvedDate, setApprovedDate] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/documentation/documents", {
        method: "POST",
        token,
        body: {
          title: title.trim(),
          reference: reference.trim() || undefined,
          version: version.trim(),
          category: category.trim() || undefined,
          approvedBy: approvedBy.trim() || undefined,
          approvedDate: approvedDate || undefined,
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
          <h2>Ajouter un document</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <label>
            Titre
            <input placeholder="ex: Procédure de nettoyage salle de production" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>

          <div className="field-row">
            <label>
              Référence
              <input value={reference} onChange={(e) => setReference(e.target.value)} />
            </label>
            <label>
              Version
              <input value={version} onChange={(e) => setVersion(e.target.value)} required />
            </label>
          </div>

          <label>
            Catégorie
            <input placeholder="ex: Procédure, Instruction, Formulaire…" value={category} onChange={(e) => setCategory(e.target.value)} />
          </label>

          <div className="field-row">
            <label>
              Approuvé par
              <input value={approvedBy} onChange={(e) => setApprovedBy(e.target.value)} />
            </label>
            <label>
              Date d'approbation
              <input type="date" value={approvedDate} onChange={(e) => setApprovedDate(e.target.value)} />
            </label>
          </div>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Ajouter le document"}
          </button>
        </form>
      </div>
    </div>
  );
}
