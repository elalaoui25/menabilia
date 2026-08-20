import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { TARGET_TYPE_LABELS, FREQUENCY_LABELS } from "./cleaningLabels";

const today = () => new Date().toISOString().slice(0, 10);

export function InterventionsPanel({ canEdit, onIntervened }) {
  const { token, user } = useAuth();
  const defaultPerformedByName = user ? `${user.firstName} ${user.lastName}` : "";

  const [plans, setPlans] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [performedAt, setPerformedAt] = useState(today());
  const [performedByName, setPerformedByName] = useState(defaultPerformedByName);
  const [notes, setNotes] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/cleaning/plans", { token });
      const active = data.plans.filter((p) => p.isActive);
      setPlans(active);
      setRows(active.map((p) => ({ planId: p.id, checked: true, productUsed: p.product })));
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

  function updateRow(planId, changes) {
    setRows((prev) => prev.map((r) => (r.planId === planId ? { ...r, ...changes } : r)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const toSubmit = rows.filter((r) => r.checked);
    if (toSubmit.length === 0) {
      setError("Sélectionne au moins un article nettoyé.");
      return;
    }

    setSubmitting(true);
    try {
      const results = await Promise.allSettled(
        toSubmit.map((r) =>
          apiRequest(`/cleaning/plans/${r.planId}/logs`, {
            method: "POST",
            token,
            body: {
              performedAt,
              performedByName: performedByName.trim(),
              productUsed: r.productUsed.trim() || undefined,
              notes: notes.trim() || undefined,
            },
          })
        )
      );
      const failed = results.filter((r) => r.status === "rejected");
      const succeeded = results.length - failed.length;
      if (failed.length > 0) {
        setError(`${failed.length} article(s) n'ont pas pu être enregistrés.`);
      } else {
        setSuccess(`Fiche d'intervention validée. Fiche de vérification du nettoyage générée pour ${succeeded} élément(s).`);
        setNotes("");
      }
      load();
      onIntervened?.();
    } finally {
      setSubmitting(false);
    }
  }

  if (!canEdit) {
    return (
      <section className="card">
        <h2>Fiche d'intervention</h2>
        <p className="detail-muted">Tu n'as pas les droits pour déclarer un nettoyage.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Fiche d'intervention</h2>
      <p className="detail-muted">
        Déclare en une seule fois tous les matériels et surfaces nettoyés. Une fois validée, la fiche part dans l'archive nettoyage et désinfection.
      </p>

      {loading ? (
        <p>Chargement…</p>
      ) : plans.length === 0 ? (
        <p>Aucun plan de nettoyage actif. Ajoute d'abord un plan.</p>
      ) : (
        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="field-row">
            <label>
              Date
              <input type="date" value={performedAt} onChange={(e) => setPerformedAt(e.target.value)} required />
            </label>
            <label>
              Effectué par
              <input value={performedByName} onChange={(e) => setPerformedByName(e.target.value)} required />
            </label>
          </div>

          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th></th>
                  <th>Désignation</th>
                  <th>Type</th>
                  <th>Emplacement</th>
                  <th>Fréquence</th>
                  <th>Produit utilisé</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => {
                  const row = rows.find((r) => r.planId === p.id);
                  if (!row) return null;
                  return (
                    <tr key={p.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={row.checked}
                          onChange={(e) => updateRow(p.id, { checked: e.target.checked })}
                        />
                      </td>
                      <td>{p.designation}</td>
                      <td>{TARGET_TYPE_LABELS[p.targetType]}</td>
                      <td>{p.location || "—"}</td>
                      <td>{FREQUENCY_LABELS[p.frequency]}</td>
                      <td>
                        <input
                          value={row.productUsed}
                          disabled={!row.checked}
                          onChange={(e) => updateRow(p.id, { productUsed: e.target.value })}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <label>
            Observations (pour toute la fiche)
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}
          {success && <p className="success-text">{success}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Valider la fiche d'intervention"}
          </button>
        </form>
      )}
    </section>
  );
}
