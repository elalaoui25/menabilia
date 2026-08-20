import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { categoryLabel } from "./receptionCategories";
import { statusLabel } from "./receiptStatus";
import { ReceiptDetailModal } from "./ReceiptDetailModal";

const SUB_FOLDERS = [
  { key: "REFUSE", label: "Refusé" },
  { key: "VALIDE", label: "Libéré" },
  { key: "QUARANTAINE", label: "En quarantaine" },
];

export function MPPanel({ canEdit }) {
  const { token } = useAuth();
  const [subFolder, setSubFolder] = useState(SUB_FOLDERS[0].key);
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  async function loadReceipts() {
    setLoading(true);
    try {
      const data = await apiRequest("/material-receipts", { token });
      setReceipts(data.receipts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReceipts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = receipts.filter((r) => r.status === subFolder);

  return (
    <section className="card">
      <h2>MP</h2>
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
      ) : filtered.length === 0 ? (
        <p>Aucune réception dans « {SUB_FOLDERS.find((f) => f.key === subFolder)?.label} ».</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Date</th>
                <th>Catégorie</th>
                <th>Produit</th>
                <th>Fournisseur</th>
                <th>Lot</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} onClick={() => setSelectedId(r.id)}>
                  <td>{new Date(r.receivedAt).toLocaleDateString("fr-FR")}</td>
                  <td>{categoryLabel(r.category)}</td>
                  <td>{r.productName}</td>
                  <td>{r.supplier}</td>
                  <td>{r.lotNumber || "—"}</td>
                  <td>
                    <span className={`status-badge status-${r.status.toLowerCase()}`}>
                      {statusLabel(r.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedId && (
        <ReceiptDetailModal
          receiptId={selectedId}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={loadReceipts}
        />
      )}
    </section>
  );
}
