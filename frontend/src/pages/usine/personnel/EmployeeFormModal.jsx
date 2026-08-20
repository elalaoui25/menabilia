import { useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { EMPLOYEE_CATEGORY_LABELS, EMPLOYEE_CATEGORY_OPTIONS } from "./personnelLabels";

export function EmployeeFormModal({ onClose, onCreated }) {
  const { token } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [position, setPosition] = useState("");
  const [category, setCategory] = useState("USINE");
  const [startDate, setStartDate] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/personnel", {
        method: "POST",
        token,
        body: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          position: position.trim() || undefined,
          category,
          startDate: startDate || undefined,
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
          <h2>Ajouter un employé</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="field-row">
            <label>
              Prénom
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </label>
            <label>
              Nom
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </label>
          </div>

          <div className="field-row">
            <label>
              Poste
              <input value={position} onChange={(e) => setPosition(e.target.value)} />
            </label>
            <label>
              Catégorie de personnel
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {EMPLOYEE_CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>{EMPLOYEE_CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Date d'entrée
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Ajouter l'employé"}
          </button>
        </form>
      </div>
    </div>
  );
}
