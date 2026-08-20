import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { SampleDetailModal } from "./SampleDetailModal";
import { CONFORMITY_LABELS, CONFORMITY_BADGE } from "./sampleLabels";

export function EchantillonnagePanel() {
  const { token } = useAuth();
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const selected = samples.find((s) => s.id === selectedId) || null;

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/sampling", { token });
      setSamples(data.samples);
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

  return (
    <div>
      <section className="card">
        <h2>Échantillonnage</h2>
        <p className="detail-muted">
          Analyses des caractéristiques physico-chimiques prélevées sur les matières premières reçues, chacune rattachée à sa fiche de réception.
        </p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : samples.length === 0 ? (
          <p>Aucun échantillon enregistré pour le moment.</p>
        ) : (
          <div className="table-scroll">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>N° fiche</th>
                  <th>Produit</th>
                  <th>Fournisseur</th>
                  <th>Lot</th>
                  <th>Date d'analyse</th>
                  <th>Analysé par</th>
                  <th>Conclusion</th>
                </tr>
              </thead>
              <tbody>
                {samples.map((s) => (
                  <tr key={s.id} onClick={() => setSelectedId(s.id)}>
                    <td>{s.materialReceipt?.id ?? "—"}</td>
                    <td>{s.materialReceipt?.productName ?? "—"}</td>
                    <td>{s.materialReceipt?.supplier ?? "—"}</td>
                    <td>{s.materialReceipt?.lotNumber || "—"}</td>
                    <td>{new Date(s.analyzedAt).toLocaleDateString("fr-FR")}</td>
                    <td>{s.analyzedByName}</td>
                    <td><span className={`status-badge ${CONFORMITY_BADGE[s.conformity]}`}>{CONFORMITY_LABELS[s.conformity]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && <SampleDetailModal sample={selected} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
