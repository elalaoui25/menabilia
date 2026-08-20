import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { categoryLabel } from "../receptionCategories";

export function StockReelPanel() {
  const { token } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await apiRequest("/stock/entries", { token });
        setEntries(data.entries);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  return (
    <section className="card">
      <h2>Stock réel</h2>
      <p className="detail-muted">Vue d'ensemble du stock actuel de matières premières.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : entries.length === 0 ? (
        <p>Aucune matière en stock.</p>
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Catégorie</th>
                <th>Produit</th>
                <th>Fournisseur</th>
                <th>Lot</th>
                <th>Entré le</th>
                <th>Quantité entrée</th>
                <th>Total prélevé</th>
                <th>Stock réel</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id}>
                  <td>{categoryLabel(e.category)}</td>
                  <td>{e.productName}</td>
                  <td>{e.supplier}</td>
                  <td>{e.lotNumber || "—"}</td>
                  <td>{new Date(e.enteredAt).toLocaleDateString("fr-FR")}</td>
                  <td>{e.quantity} {e.unit}</td>
                  <td>{e.totalWithdrawn} {e.unit}</td>
                  <td>
                    <strong className={e.remaining <= 0 ? "detail-muted" : ""}>
                      {e.remaining} {e.unit}
                    </strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
