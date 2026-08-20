import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

const STATUS_LABELS = {
  EN_COURS: "En cours",
  TERMINE: "Terminé",
  LIBERE: "Libéré",
  REFUSE: "Refusé",
};

const STATUS_BADGE = {
  EN_COURS: "status-en_attente",
  TERMINE: "status-en_attente",
  LIBERE: "status-valide",
  REFUSE: "status-refuse",
};

export function TracabilitePanel() {
  const { token } = useAuth();
  const [batches, setBatches] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedId, setSelectedId] = useState(null);
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    apiRequest("/production", { token })
      .then((data) => setBatches(data.batches))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedId == null) {
      setReport(null);
      return;
    }
    setReportLoading(true);
    apiRequest(`/production/${selectedId}/traceability`, { token })
      .then(setReport)
      .catch((err) => setError(err.message))
      .finally(() => setReportLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const filtered = batches.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return b.lotNumber.toLowerCase().includes(q) || b.productName.toLowerCase().includes(q);
  });

  return (
    <div>
      <section className="card">
        <h2>Traçabilité de lot</h2>
        <p className="detail-muted">
          Recherche un lot pour retrouver toutes les matières premières utilisées (amont) et toutes les destinations livrées (aval).
        </p>

        <label>
          Rechercher un lot ou un produit
          <input
            placeholder="ex: LOT-2026-001 ou Gel douche"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : filtered.length === 0 ? (
          <p>Aucun lot trouvé.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>N° de lot</th>
                  <th>Produit</th>
                  <th>Date début</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id} onClick={() => setSelectedId(b.id)}>
                    <td>{b.lotNumber}</td>
                    <td>{b.productName}</td>
                    <td>{new Date(b.startDate).toLocaleDateString("fr-FR")}</td>
                    <td>
                      <span className={`status-badge ${STATUS_BADGE[b.status]}`}>{STATUS_LABELS[b.status]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedId != null && (
        <section className="card">
          <div className="panel-header">
            <h2>Fiche de traçabilité — {report?.batch?.lotNumber || "…"}</h2>
            <button className="btn-secondary" onClick={() => setSelectedId(null)}>Fermer</button>
          </div>

          {reportLoading ? (
            <p>Chargement…</p>
          ) : report ? (
            <>
              <div className="detail-grid">
                <div><span className="detail-label">Produit</span>{report.batch.productName}</div>
                <div><span className="detail-label">N° de lot</span>{report.batch.lotNumber}</div>
                <div><span className="detail-label">Date de production</span>{new Date(report.batch.startDate).toLocaleDateString("fr-FR")}</div>
                <div><span className="detail-label">DLC</span>{report.batch.expiryDate ? new Date(report.batch.expiryDate).toLocaleDateString("fr-FR") : "—"}</div>
                <div>
                  <span className="detail-label">Statut</span>
                  <span className={`status-badge ${STATUS_BADGE[report.batch.status]}`}>{STATUS_LABELS[report.batch.status]}</span>
                </div>
              </div>

              <h3>Amont — matières premières utilisées</h3>
              {report.upstream.length === 0 ? (
                <p>Aucune matière première rattachée à ce lot.</p>
              ) : (
                <div className="table-scroll">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Produit</th>
                        <th>N° de lot MP</th>
                        <th>Fournisseur</th>
                        <th>Quantité</th>
                        <th>DLC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.upstream.map((m) => (
                        <tr key={m.id}>
                          <td>{m.productName}</td>
                          <td>{m.lotNumber || "—"}</td>
                          <td>{m.supplier}</td>
                          <td>{m.quantity} {m.unit}</td>
                          <td>{m.expiryDate ? new Date(m.expiryDate).toLocaleDateString("fr-FR") : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <h3>Aval — destinations livrées</h3>
              {!report.downstream ? (
                <p>Ce lot n'est pas encore entré en stock produit fini.</p>
              ) : report.downstream.shipments.length === 0 ? (
                <p>Aucune expédition enregistrée pour ce lot.</p>
              ) : (
                <div className="table-scroll">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Destination</th>
                        <th>Quantité</th>
                        <th>Chauffeur</th>
                        <th>Matricule</th>
                        <th>Étiquetage</th>
                        <th>Emballage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.downstream.shipments.map((s) => (
                        <tr key={s.id}>
                          <td>{new Date(s.withdrawnAt).toLocaleDateString("fr-FR")}</td>
                          <td>{s.destination || "—"}</td>
                          <td>{s.quantity}</td>
                          <td>{s.driverName || "—"}</td>
                          <td>{s.vehiclePlate || "—"}</td>
                          <td>
                            <span className={`status-badge ${s.labelingConform ? "status-valide" : "status-refuse"}`}>
                              {s.labelingConform ? "Conforme" : "Non conforme"}
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge ${s.packagingConform ? "status-valide" : "status-refuse"}`}>
                              {s.packagingConform ? "Conforme" : "Non conforme"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : null}
        </section>
      )}
    </div>
  );
}
