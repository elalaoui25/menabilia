import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { RecruitmentFormModal } from "./RecruitmentFormModal";
import { RecruitmentDetailModal } from "./RecruitmentDetailModal";
import { REQUEST_TYPE_LABELS, STATUS_LABELS, STATUS_BADGE } from "./recruitmentLabels";

export function RecrutementPanel({ canEdit, filterDepartment, title, description }) {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/recruitment", { token });
      setRequests(data.requests);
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

  const filtered = filterDepartment ? requests.filter((r) => r.department === filterDepartment) : requests;

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>{title ?? "Recrutement"}</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Nouvelle demande de recrutement
            </button>
          )}
        </div>
        <p className="detail-muted">
          {description ??
            "Demande de recrutement, visa Demandeur → RH → Direction Générale, documents joints (fiche de renseignement, grille de sélection, dossier personnel…), et transfert vers le Personnel une fois le candidat retenu."}
        </p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : filtered.length === 0 ? (
          <p>Aucune demande de recrutement enregistrée.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Poste</th>
                  <th>Demandeur</th>
                  <th>Nature</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} onClick={() => setSelectedId(r.id)}>
                    <td>{new Date(r.requestDate).toLocaleDateString("fr-FR")}</td>
                    <td>{r.jobTitle}</td>
                    <td>{r.requestedByName}</td>
                    <td>{REQUEST_TYPE_LABELS[r.requestType]}</td>
                    <td><span className={`status-badge ${STATUS_BADGE[r.status]}`}>{STATUS_LABELS[r.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <RecruitmentFormModal
          defaultDepartment={filterDepartment ?? "USINE"}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selectedId && (
        <RecruitmentDetailModal
          requestId={selectedId}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={load}
        />
      )}
    </div>
  );
}
