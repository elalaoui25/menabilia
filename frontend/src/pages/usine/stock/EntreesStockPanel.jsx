import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { categoryLabel } from "../receptionCategories";

export function EntreesStockPanel({ canEdit, onEntered }) {
  const { token } = useAuth();
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submittingId, setSubmittingId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/stock/available-receipts", { token });
      setReceipts(data.receipts);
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

  async function handleEnter(receiptId) {
    setError("");
    setSubmittingId(receiptId);
    try {
      await apiRequest("/stock/entries", { method: "POST", token, body: { receiptId } });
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
      <h2>Entrées en stock</h2>
      <p className="detail-muted">Matières premières libérées, en attente d'entrée en stock.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : receipts.length === 0 ? (
        <p>Aucune matière libérée en attente d'entrée en stock.</p>
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Date réception</th>
                <th>Catégorie</th>
                <th>Produit</th>
                <th>Fournisseur</th>
                <th>Lot</th>
                <th>Quantité</th>
                {canEdit && <th></th>}
              </tr>
            </thead>
            <tbody>
              {receipts.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.receivedAt).toLocaleDateString("fr-FR")}</td>
                  <td>{categoryLabel(r.category)}</td>
                  <td>{r.productName}</td>
                  <td>{r.supplier}</td>
                  <td>{r.lotNumber || "—"}</td>
                  <td>{r.quantity} {r.unit}</td>
                  {canEdit && (
                    <td>
                      <button
                        className="btn-status btn-status-valide"
                        disabled={submittingId === r.id}
                        onClick={() => handleEnter(r.id)}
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
