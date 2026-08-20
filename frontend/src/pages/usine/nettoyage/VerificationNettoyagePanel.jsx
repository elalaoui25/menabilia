import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { VERIFICATION_STATUS_LABELS } from "./cleaningLabels";

export function VerificationNettoyagePanel({ canEdit, onVerified }) {
  const { token } = useAuth();
  const [logs, setLogs] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/cleaning/logs", { token });
      const pending = data.logs.filter((l) => !l.verification);
      setLogs(pending);
      setRows(pending.map((l) => ({ logId: l.id, status: "CONFORME", observation: "" })));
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

  function updateRow(logId, changes) {
    setRows((prev) => prev.map((r) => (r.logId === logId ? { ...r, ...changes } : r)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const results = await Promise.allSettled(
        rows.map((r) =>
          apiRequest(`/cleaning/logs/${r.logId}/verify`, {
            method: "POST",
            token,
            body: { status: r.status, observation: r.observation.trim() || undefined },
          })
        )
      );
      const failed = results.filter((r) => r.status === "rejected");
      if (failed.length > 0) {
        setError(`${failed.length} vérification(s) n'ont pas pu être enregistrées.`);
      } else {
        setSuccess("Fiche de vérification validée. Retrouve les résultats dans l'archive.");
      }
      load();
      onVerified?.();
    } finally {
      setSubmitting(false);
    }
  }

  if (!canEdit) {
    return (
      <section className="card">
        <h2>Fiche de vérification</h2>
        <p className="detail-muted">Tu n'as pas les droits pour vérifier un nettoyage.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Fiche de vérification</h2>
      <p className="detail-muted">
        Vérifie en une seule fois tous les nettoyages déclarés. Une fois validée, la fiche part dans l'archive nettoyage et désinfection.
      </p>

      {loading ? (
        <p>Chargement…</p>
      ) : logs.length === 0 ? (
        <p>Aucun nettoyage en attente de vérification.</p>
      ) : (
        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Matériel / Surface</th>
                  <th>Produit utilisé</th>
                  <th>Effectué par</th>
                  <th>Statut</th>
                  <th>Observation</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const row = rows.find((r) => r.logId === log.id);
                  if (!row) return null;
                  return (
                    <tr key={log.id}>
                      <td>{new Date(log.performedAt).toLocaleDateString("fr-FR")}</td>
                      <td>{log.plan?.designation || "—"}</td>
                      <td>{log.productUsed || "—"}</td>
                      <td>{log.performedByName}</td>
                      <td>
                        <select value={row.status} onChange={(e) => updateRow(log.id, { status: e.target.value })}>
                          {Object.entries(VERIFICATION_STATUS_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          value={row.observation}
                          onChange={(e) => updateRow(log.id, { observation: e.target.value })}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {error && <p className="error-text">{error}</p>}
          {success && <p className="success-text">{success}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Enregistrement…" : "Valider la fiche de vérification"}
          </button>
        </form>
      )}
    </section>
  );
}
