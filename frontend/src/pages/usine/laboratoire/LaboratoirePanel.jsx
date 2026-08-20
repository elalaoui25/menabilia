import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { LabPlanFormModal } from "./LabPlanFormModal";
import { LabPlanDetailModal } from "./LabPlanDetailModal";
import { RESULT_STATUS_LABELS, RESULT_STATUS_BADGE } from "./labLabels";

export function LaboratoirePanel({ canEdit }) {
  const { token } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/lab/plans", { token });
      setPlans(data.plans);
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
    apiRequest(`/lab/plans/${selectedId}`, { token })
      .then((data) => setSelected(data.plan))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>Laboratoire de contrôle</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Nouveau plan d'échantillonnage
            </button>
          )}
        </div>
        <p className="detail-muted">Plans d'échantillonnage par lot, résultats de contrôle et interprétation.</p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : plans.length === 0 ? (
          <p>Aucun plan d'échantillonnage enregistré.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Lot</th>
                  <th>Paramètre</th>
                  <th>Spécification</th>
                  <th>Dernier résultat</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => {
                  const last = p.results?.[0];
                  return (
                    <tr key={p.id} onClick={() => setSelectedId(p.id)}>
                      <td>{p.batch ? `${p.batch.lotNumber} — ${p.batch.productName}` : "—"}</td>
                      <td>{p.parameter}</td>
                      <td>{p.specification}</td>
                      <td>
                        {last ? (
                          <span className={`status-badge ${RESULT_STATUS_BADGE[last.status]}`}>{RESULT_STATUS_LABELS[last.status]}</span>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <LabPlanFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <LabPlanDetailModal
          plan={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            const data = await apiRequest(`/lab/plans/${selectedId}`, { token });
            setSelected(data.plan);
            load();
          }}
        />
      )}
    </div>
  );
}
