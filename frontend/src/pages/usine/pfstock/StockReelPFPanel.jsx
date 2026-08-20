import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";

export function StockReelPFPanel() {
  const { token } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await apiRequest("/pf-stock/entries", { token });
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
      <h2>Stock réel PF</h2>
      <p className="detail-muted">Vue d'ensemble du stock actuel de produits finis.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : entries.length === 0 ? (
        <p>Aucun produit fini en stock.</p>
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
                <th>Quantité entrée</th>
                <th>Total sorti</th>
                <th>Stock réel</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id}>
                  <td>{e.productName}</td>
                  <td>{new Date(e.startDate).toLocaleDateString("fr-FR")}</td>
                  <td>{e.lotNumber}</td>
                  <td>{e.packaging || "—"}</td>
                  <td>{e.expiryDate ? new Date(e.expiryDate).toLocaleDateString("fr-FR") : "—"}</td>
                  <td>{e.quantity}</td>
                  <td>{e.totalWithdrawn}</td>
                  <td>
                    <strong className={e.remaining <= 0 ? "detail-muted" : ""}>{e.remaining}</strong>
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
