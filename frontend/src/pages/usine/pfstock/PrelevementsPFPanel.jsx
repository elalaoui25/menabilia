import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { PFStockEntryModal } from "./PFStockEntryModal";

export function PrelevementsPFPanel({ canEdit }) {
  const { token } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);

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

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const available = entries.filter((e) => e.remaining > 0);
  const selected = entries.find((e) => e.id === selectedId);

  return (
    <section className="card">
      <h2>Prélèvements PF</h2>
      <p className="detail-muted">Produits finis disponibles en stock. Clique sur un produit pour enregistrer une sortie.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : available.length === 0 ? (
        <p>Aucun produit disponible en stock.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Lot</th>
                <th>Contenance</th>
                <th>DLC</th>
                <th>Stock réel</th>
              </tr>
            </thead>
            <tbody>
              {available.map((e) => (
                <tr key={e.id} onClick={() => setSelectedId(e.id)}>
                  <td>{e.productName}</td>
                  <td>{e.lotNumber}</td>
                  <td>{e.packaging || "—"}</td>
                  <td>{e.expiryDate ? new Date(e.expiryDate).toLocaleDateString("fr-FR") : "—"}</td>
                  <td>{e.remaining}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <PFStockEntryModal
          entry={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={load}
        />
      )}
    </section>
  );
}
