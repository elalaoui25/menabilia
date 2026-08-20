import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { DocumentFormModal } from "./DocumentFormModal";
import { DocumentDetailModal } from "./DocumentDetailModal";
import { DOC_STATUS_LABELS, DOC_STATUS_BADGE } from "./docLabels";

export function DocumentsPanel({ canEdit }) {
  const { token } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/documentation/documents", { token });
      setDocuments(data.documents);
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

  const selected = documents.find((d) => d.id === selectedId);

  return (
    <section className="card">
      <div className="panel-header">
        <h2>Documents qualité</h2>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            Ajouter un document
          </button>
        )}
      </div>
      <p className="detail-muted">Registre des procédures, instructions et formulaires (SOP) avec version et statut.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : documents.length === 0 ? (
        <p>Aucun document enregistré.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Référence</th>
                <th>Version</th>
                <th>Catégorie</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((d) => (
                <tr key={d.id} onClick={() => setSelectedId(d.id)}>
                  <td>{d.title}</td>
                  <td>{d.reference || "—"}</td>
                  <td>{d.version}</td>
                  <td>{d.category || "—"}</td>
                  <td><span className={`status-badge ${DOC_STATUS_BADGE[d.status]}`}>{DOC_STATUS_LABELS[d.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <DocumentFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selected && (
        <DocumentDetailModal
          document={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={load}
        />
      )}
    </section>
  );
}
