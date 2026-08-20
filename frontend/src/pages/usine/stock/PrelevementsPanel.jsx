import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { categoryLabel } from "../receptionCategories";
import { StockEntryModal } from "./StockEntryModal";

export function PrelevementsPanel({ canEdit }) {
  const { token } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);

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

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const available = entries.filter((e) => e.remaining > 0);
  const selected = entries.find((e) => e.id === selectedId);

  return (
    <section className="card">
      <h2>Prélèvements</h2>
      <p className="detail-muted">Lots disponibles en stock. Clique sur un lot pour enregistrer un prélèvement.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : available.length === 0 ? (
        <p>Aucun lot disponible en stock.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Catégorie</th>
                <th>Produit</th>
                <th>Fournisseur</th>
                <th>Lot</th>
                <th>Stock réel</th>
              </tr>
            </thead>
            <tbody>
              {available.map((e) => (
                <tr key={e.id} onClick={() => setSelectedId(e.id)}>
                  <td>{categoryLabel(e.category)}</td>
                  <td>{e.productName}</td>
                  <td>{e.supplier}</td>
                  <td>{e.lotNumber || "—"}</td>
                  <td>{e.remaining} {e.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <StockEntryModal
          entry={selected}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={load}
        />
      )}
    </section>
  );
}
