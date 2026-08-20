import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { LaunchProductionModal } from "./production/LaunchProductionModal";
import { ProductionBatchDetailModal } from "./production/ProductionBatchDetailModal";
import { ProductionStageModal } from "./production/ProductionStageModal";
import { STAGE_LABELS, stageFormButtonLabel } from "./production/productionStages";

const STATUS_LABELS = {
  EN_COURS: "En cours",
  TERMINE: "Terminé",
  LIBERE: "Libéré",
  REFUSE: "Refusé",
};

const SUB_FOLDERS = [
  { key: "en-cours", label: "En cours" },
  { key: "archive", label: "Archive" },
];

export function ProductionFolder({ canEdit }) {
  const { token } = useAuth();
  const [subFolder, setSubFolder] = useState(SUB_FOLDERS[0].key);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLaunch, setShowLaunch] = useState(false);
  const [selected, setSelected] = useState(null);
  const [stageBatch, setStageBatch] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/production", { token });
      setBatches(data.batches);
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

  const enCours = batches.filter((b) => b.status === "EN_COURS");
  const archive = batches.filter((b) => b.status !== "EN_COURS");
  const rows = subFolder === "en-cours" ? enCours : archive;

  return (
    <section className="card">
      <div className="panel-header">
        <h2>Production</h2>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowLaunch(true)}>
            Lancement production
          </button>
        )}
      </div>

      <div className="subtabs">
        {SUB_FOLDERS.map((f) => (
          <button
            key={f.key}
            className={`subtab${subFolder === f.key ? " active" : ""}`}
            onClick={() => setSubFolder(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : rows.length === 0 ? (
        <p>
          {subFolder === "en-cours"
            ? "Aucune production en cours."
            : "Aucune production archivée pour le moment."}
        </p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Fiche N°</th>
                <th>Lot</th>
                <th>Produit</th>
                <th>Date début</th>
                <th>Qté prévue (kg)</th>
                {subFolder === "en-cours" ? (
                  <>
                    <th>Étape</th>
                    {canEdit && <th></th>}
                  </>
                ) : (
                  <th>Statut</th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} onClick={() => setSelected(b)}>
                  <td>{b.sheetNumber}</td>
                  <td>{b.lotNumber}</td>
                  <td>{b.productName}</td>
                  <td>{new Date(b.startDate).toLocaleDateString("fr-FR")}</td>
                  <td>{b.plannedQuantity ?? "—"}</td>
                  {subFolder === "en-cours" ? (
                    <>
                      <td>{STAGE_LABELS[b.stage] ?? b.stage}</td>
                      {canEdit && (
                        <td>
                          <button
                            className="btn-status btn-status-valide"
                            onClick={(e) => {
                              e.stopPropagation();
                              setStageBatch(b);
                            }}
                          >
                            {stageFormButtonLabel(b.stage)}
                          </button>
                        </td>
                      )}
                    </>
                  ) : (
                    <td>{STATUS_LABELS[b.status] ?? b.status}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showLaunch && (
        <LaunchProductionModal
          onClose={() => setShowLaunch(false)}
          onLaunched={() => {
            setShowLaunch(false);
            load();
          }}
        />
      )}

      {selected && (
        <ProductionBatchDetailModal batch={selected} onClose={() => setSelected(null)} />
      )}

      {stageBatch && (
        <ProductionStageModal
          key={`${stageBatch.id}-${stageBatch.stage}`}
          batch={stageBatch}
          onClose={() => setStageBatch(null)}
          onCompleted={() => {
            setStageBatch(null);
            load();
          }}
          onBack={(updated) => {
            setStageBatch(updated);
            load();
          }}
        />
      )}
    </section>
  );
}
