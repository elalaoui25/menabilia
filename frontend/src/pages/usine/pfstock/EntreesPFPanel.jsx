import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function EntreesPFPanel({ canEdit, onEntered }) {
  const { token } = useAuth();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submittingId, setSubmittingId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/pf-stock/available-batches", { token });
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

  async function handleEnter(productionBatchId) {
    setError("");
    setSubmittingId(productionBatchId);
    try {
      await apiRequest("/pf-stock/entries", { method: "POST", token, body: { productionBatchId } });
      await load();
      onEntered?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <section className="card">
      <h2>Entrées stock PF</h2>
      <p className="detail-muted">Produits finis libérés, en attente d'entrée en stock.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : batches.length === 0 ? (
        <p>Aucun produit libéré en attente d'entrée en stock.</p>
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Date production</th>
                <th>N° de lot</th>
                <th>Contenance</th>
                <th>DLC</th>
                <th>Quantité (unité)</th>
                {canEdit && <th></th>}
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.id}>
                  <td>{b.productName}</td>
                  <td>{new Date(b.startDate).toLocaleDateString("fr-FR")}</td>
                  <td>{b.lotNumber}</td>
                  <td>{b.packaging || "—"}</td>
                  <td>{b.expiryDate ? new Date(b.expiryDate).toLocaleDateString("fr-FR") : "—"}</td>
                  <td>{b.unitsCount ?? "—"}</td>
                  {canEdit && (
                    <td>
                      <button
                        className="btn-status btn-status-valide"
                        disabled={submittingId === b.id || !b.unitsCount}
                        onClick={() => handleEnter(b.id)}
                        title={!b.unitsCount ? "Quantité (nombre produit) manquante sur la fiche" : undefined}
                      >
                        Entrer en stock
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
