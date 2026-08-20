import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { EmployeeFormModal } from "./EmployeeFormModal";
import { EmployeeDetailModal } from "./EmployeeDetailModal";
import {
  HEALTH_STATUS_LABELS,
  HEALTH_STATUS_BADGE,
  EMPLOYEE_CATEGORY_LABELS,
  EMPLOYEE_CATEGORY_OPTIONS,
} from "./personnelLabels";

const CATEGORY_FILTERS = [{ key: "TOUS", label: "Tous" }, ...EMPLOYEE_CATEGORY_OPTIONS.map((c) => ({ key: c, label: EMPLOYEE_CATEGORY_LABELS[c] }))];

export function PersonnelPanel({ canEdit }) {
  const { token } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("TOUS");

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/personnel", { token });
      setEmployees(data.employees);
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

  useEffect(() => {
    if (selectedId == null) {
      setSelected(null);
      return;
    }
    apiRequest(`/personnel/${selectedId}`, { token })
      .then((data) => setSelected(data.employee))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const filtered = categoryFilter === "TOUS" ? employees : employees.filter((e) => e.category === categoryFilter);

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>Personnel — hygiène &amp; formation</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Ajouter un employé
            </button>
          )}
        </div>
        <p className="detail-muted">Suivi des visites médicales et des formations hygiène/GMP du personnel.</p>

        <div className="subtabs">
          {CATEGORY_FILTERS.map((f) => (
            <button
              key={f.key}
              className={`subtab${categoryFilter === f.key ? " active" : ""}`}
              onClick={() => setCategoryFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : filtered.length === 0 ? (
          <p>Aucun employé dans cette catégorie.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Poste</th>
                  <th>Catégorie</th>
                  <th>Statut</th>
                  <th>Dernière visite médicale</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id} onClick={() => setSelectedId(e.id)}>
                    <td>{e.firstName} {e.lastName}</td>
                    <td>{e.position || "—"}</td>
                    <td><span className="category-badge">{EMPLOYEE_CATEGORY_LABELS[e.category]}</span></td>
                    <td>
                      <span className={`status-badge ${e.isActive ? "status-valide" : "status-en_attente"}`}>
                        {e.isActive ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td>
                      {e.lastHealthCheck ? (
                        <>
                          {new Date(e.lastHealthCheck.checkDate).toLocaleDateString("fr-FR")}{" "}
                          <span className={`status-badge ${HEALTH_STATUS_BADGE[e.lastHealthCheck.status]}`}>
                            {HEALTH_STATUS_LABELS[e.lastHealthCheck.status]}
                          </span>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <EmployeeFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <EmployeeDetailModal
          employee={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            const data = await apiRequest(`/personnel/${selectedId}`, { token });
            setSelected(data.employee);
            load();
          }}
        />
      )}
    </div>
  );
}
