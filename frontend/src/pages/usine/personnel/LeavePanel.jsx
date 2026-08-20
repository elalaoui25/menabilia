import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { LeaveFormModal } from "./LeaveFormModal";
import { LeaveDetailModal } from "./LeaveDetailModal";
import { LEAVE_TYPE_LABELS, LEAVE_TYPE_OPTIONS, LEAVE_STATUS_LABELS, LEAVE_STATUS_BADGE } from "./leaveLabels";
import { EMPLOYEE_CATEGORY_LABELS } from "./personnelLabels";

export function LeavePanel({ canEdit, filterEmployeeCategory, title, description }) {
  // La Maladie reste réservée à Gestion du personnel : les autres modules
  // (Usine, Dépôt, SAV) ne gèrent que Congé et Absence.
  const availableTypes = filterEmployeeCategory ? LEAVE_TYPE_OPTIONS.filter((t) => t !== "MALADIE") : LEAVE_TYPE_OPTIONS;
  const typeFilters = [{ key: "TOUS", label: "Tous" }, ...availableTypes.map((t) => ({ key: t, label: LEAVE_TYPE_LABELS[t] }))];
  const { token } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [typeFilter, setTypeFilter] = useState("TOUS");

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/leave", { token });
      setLeaves(data.leaves);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const byCategory = filterEmployeeCategory
    ? leaves.filter((l) => l.employee.category === filterEmployeeCategory && l.type !== "MALADIE")
    : leaves;
  const filtered = typeFilter === "TOUS" ? byCategory : byCategory.filter((l) => l.type === typeFilter);

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>{title ?? "Congés, maladies & absences"}</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Nouvelle demande
            </button>
          )}
        </div>
        <p className="detail-muted">
          {description ?? "Suivi des congés, arrêts maladie et absences du personnel, avec validation et justificatif joint."}
        </p>

        <div className="subtabs">
          {typeFilters.map((f) => (
            <button
              key={f.key}
              className={`subtab${typeFilter === f.key ? " active" : ""}`}
              onClick={() => setTypeFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : filtered.length === 0 ? (
          <p>Aucune demande dans cette catégorie.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Employé</th>
                  {!filterEmployeeCategory && <th>Module</th>}
                  <th>Type</th>
                  <th>Du</th>
                  <th>Au</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l) => (
                  <tr key={l.id} onClick={() => setSelectedId(l.id)}>
                    <td>{l.employee.firstName} {l.employee.lastName}</td>
                    {!filterEmployeeCategory && (
                      <td><span className="category-badge">{EMPLOYEE_CATEGORY_LABELS[l.employee.category]}</span></td>
                    )}
                    <td><span className="category-badge">{LEAVE_TYPE_LABELS[l.type]}</span></td>
                    <td>{new Date(l.startDate).toLocaleDateString("fr-FR")}</td>
                    <td>{new Date(l.endDate).toLocaleDateString("fr-FR")}</td>
                    <td><span className={`status-badge ${LEAVE_STATUS_BADGE[l.status]}`}>{LEAVE_STATUS_LABELS[l.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <LeaveFormModal
          filterEmployeeCategory={filterEmployeeCategory}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selectedId && (
        <LeaveDetailModal
          leaveId={selectedId}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={load}
        />
      )}
    </div>
  );
}
