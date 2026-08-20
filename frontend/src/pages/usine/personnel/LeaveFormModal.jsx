import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { LEAVE_TYPE_LABELS, LEAVE_TYPE_OPTIONS } from "./leaveLabels";

const today = () => new Date().toISOString().slice(0, 10);

export function LeaveFormModal({ onClose, onCreated, filterEmployeeCategory }) {
  const { token } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [type, setType] = useState("CONGE");
  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState(today());
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // La Maladie reste réservée à Gestion du personnel : les autres modules
  // (Usine, Dépôt, SAV) ne gèrent que Congé et Absence.
  const availableTypes = filterEmployeeCategory ? LEAVE_TYPE_OPTIONS.filter((t) => t !== "MALADIE") : LEAVE_TYPE_OPTIONS;

  useEffect(() => {
    const query = filterEmployeeCategory ? `?category=${filterEmployeeCategory}` : "";
    apiRequest(`/personnel${query}`, { token })
      .then((data) => {
        setEmployees(data.employees);
        if (data.employees[0]) setEmployeeId(String(data.employees[0].id));
      })
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!employeeId) {
      setError("Sélectionnez un employé");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest(`/leave/employees/${employeeId}`, {
        method: "POST",
        token,
        body: {
          type,
          startDate,
          endDate,
          reason: reason.trim() || undefined,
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
          <h2>Nouvelle demande — {filterEmployeeCategory ? "congé ou absence" : "congé, maladie ou absence"}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        </div>

        {error && employees.length === 0 && <p className="error-text">{error}</p>}

        {employees.length === 0 ? (
          !error && (
            <p className="detail-muted">
              Aucun employé enregistré dans cette catégorie. Ajoutez d'abord un employé dans Gestion du personnel.
            </p>
          )
        ) : (
          <form onSubmit={handleSubmit} className="stacked-form">
            <div className="field-row">
              <label>
                Employé
                <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} required>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </select>
              </label>
              <label>
                Type
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  {availableTypes.map((t) => (
                    <option key={t} value={t}>{LEAVE_TYPE_LABELS[t]}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="field-row">
              <label>
                Date de début
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              </label>
              <label>
                Date de fin
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </label>
            </div>

            <label>
              Motif / précisions
              <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>

            {error && <p className="error-text">{error}</p>}
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Enregistrement…" : "Soumettre la demande"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
