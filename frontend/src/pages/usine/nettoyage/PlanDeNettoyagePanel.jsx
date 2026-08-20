import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { CleaningPlanFormModal } from "./CleaningPlanFormModal";
import { CleaningPlanDetailModal } from "./CleaningPlanDetailModal";
import { TARGET_TYPE_LABELS, FREQUENCY_LABELS, verificationBadge } from "./cleaningLabels";

export function PlanDeNettoyagePanel({ canEdit }) {
  const { token } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/cleaning/plans", { token });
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
      setSelectedPlan(null);
      return;
    }
    apiRequest(`/cleaning/plans/${selectedId}`, { token })
      .then((data) => setSelectedPlan(data.plan))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <section className="card">
      <div className="panel-header">
        <h2>Plan de nettoyage</h2>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            Ajouter un plan
          </button>
        )}
      </div>
      <p className="detail-muted">Déclaration du matériel, des surfaces, produits et fréquences de nettoyage.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : plans.length === 0 ? (
        <p>Aucun plan de nettoyage enregistré pour le moment.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Désignation</th>
                <th>Type</th>
                <th>Emplacement</th>
                <th>Produit</th>
                <th>Fréquence</th>
                <th>Dernier nettoyage</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => {
                const badge = p.lastLog ? verificationBadge(p.lastLog.verification) : null;
                return (
                  <tr key={p.id} onClick={() => setSelectedId(p.id)}>
                    <td>{p.designation}{!p.isActive && " (inactif)"}</td>
                    <td>{TARGET_TYPE_LABELS[p.targetType]}</td>
                    <td>{p.location || "—"}</td>
                    <td>{p.product}</td>
                    <td>{FREQUENCY_LABELS[p.frequency]}</td>
                    <td>
                      {p.lastLog ? (
                        <>
                          {new Date(p.lastLog.performedAt).toLocaleDateString("fr-FR")}{" "}
                          <span className={`status-badge ${badge.cls}`}>{badge.label}</span>
                        </>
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

      {showCreate && (
        <CleaningPlanFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selectedPlan && (
        <CleaningPlanDetailModal
          plan={selectedPlan}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            const data = await apiRequest(`/cleaning/plans/${selectedId}`, { token });
            setSelectedPlan(data.plan);
            load();
          }}
          onDeleted={() => {
            setSelectedId(null);
            load();
          }}
        />
      )}
    </section>
  );
}
