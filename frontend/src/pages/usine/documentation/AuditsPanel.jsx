import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { AuditFormModal } from "./AuditFormModal";
import { AuditDetailModal } from "./AuditDetailModal";
import { AUDIT_STATUS_LABELS, AUDIT_STATUS_BADGE } from "./docLabels";

export function AuditsPanel({ canEdit }) {
  const { token } = useAuth();
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/documentation/audits", { token });
      setAudits(data.audits);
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

  const selected = audits.find((a) => a.id === selectedId);

  return (
    <section className="card">
      <div className="panel-header">
        <h2>Audits internes</h2>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            Planifier un audit
          </button>
        )}
      </div>
      <p className="detail-muted">Programme d'audits internes et suivi des constats.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : audits.length === 0 ? (
        <p>Aucun audit enregistré.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Date</th>
                <th>Périmètre</th>
                <th>Auditeur</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {audits.map((a) => (
                <tr key={a.id} onClick={() => setSelectedId(a.id)}>
                  <td>{new Date(a.auditDate).toLocaleDateString("fr-FR")}</td>
                  <td>{a.scope}</td>
                  <td>{a.auditor}</td>
                  <td><span className={`status-badge ${AUDIT_STATUS_BADGE[a.status]}`}>{AUDIT_STATUS_LABELS[a.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <AuditFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <AuditDetailModal
          audit={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={() => {
            setSelectedId(null);
            load();
          }}
        />
      )}
    </section>
  );
}
