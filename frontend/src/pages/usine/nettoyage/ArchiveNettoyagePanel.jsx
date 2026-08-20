import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { verificationBadge } from "./cleaningLabels";

export function ArchiveNettoyagePanel() {
  const { token } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/cleaning/logs", { token })
      .then((data) => setLogs(data.logs))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="card">
      <h2>Archive des opérations de nettoyage</h2>
      <p className="detail-muted">Historique complet de tous les nettoyages et vérifications effectués.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : logs.length === 0 ? (
        <p>Aucune opération de nettoyage enregistrée pour le moment.</p>
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Matériel / Surface</th>
                <th>Produit utilisé</th>
                <th>Effectué par</th>
                <th>Vérification</th>
                <th>Vérifié par</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const badge = verificationBadge(log.verification);
                return (
                  <tr key={log.id}>
                    <td>{new Date(log.performedAt).toLocaleDateString("fr-FR")}</td>
                    <td>{log.plan?.designation || "—"}</td>
                    <td>{log.productUsed || "—"}</td>
                    <td>{log.performedByName}</td>
                    <td>
                      <span className={`status-badge ${badge.cls}`}>{badge.label}</span>
                    </td>
                    <td>{log.verification?.verifiedBy ? `${log.verification.verifiedBy.firstName} ${log.verification.verifiedBy.lastName}` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
