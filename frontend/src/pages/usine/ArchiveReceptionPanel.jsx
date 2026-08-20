import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { categoryLabel } from "./receptionCategories";
import { statusLabel } from "./receiptStatus";
import { ReceiptEditModal } from "./ReceiptEditModal";

export function ArchiveReceptionPanel({ canEdit }) {
  const { token } = useAuth();
  const [receipts, setReceipts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const [receiptsData, historyData] = await Promise.all([
        apiRequest("/material-receipts", { token }),
        apiRequest("/material-receipts/history", { token }),
      ]);
      setReceipts(receiptsData.receipts);
      setHistory(historyData.history);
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
    <div className="stacked-form">
      <section className="card">
        <h2>Réceptions enregistrées</h2>
        <p className="detail-muted">Toutes les réceptions de matières premières enregistrées.</p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : receipts.length === 0 ? (
          <p>Aucune réception enregistrée pour le moment.</p>
        ) : (
          <div className="table-scroll">
            <table className={`table${canEdit ? " table-clickable" : ""}`}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Catégorie</th>
                  <th>Produit</th>
                  <th>Fournisseur</th>
                  <th>Quantité</th>
                  <th>Lot</th>
                  <th>Conformité</th>
                  <th>Statut</th>
                  <th>Reçu par</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.id} onClick={canEdit ? () => setSelected(r) : undefined}>
                    <td>{new Date(r.receivedAt).toLocaleDateString("fr-FR")}</td>
                    <td>{categoryLabel(r.category)}</td>
                    <td>{r.productName}</td>
                    <td>{r.supplier}</td>
                    <td>{r.quantity} {r.unit}</td>
                    <td>{r.lotNumber || "—"}</td>
                    <td>{r.isConform ? "Conforme" : "Non conforme"}</td>
                    <td>
                      <span className={`status-badge status-${r.status.toLowerCase()}`}>
                        {statusLabel(r.status)}
                      </span>
                    </td>
                    <td>{r.receivedByName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <ReceiptEditModal
          receipt={selected}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setSelected(null);
            load();
          }}
          onDeleted={() => {
            setSelected(null);
            load();
          }}
        />
      )}

      <section className="card">
        <h2>Historique des changements de statut</h2>
        <p className="detail-muted">Historique complet de toutes les réceptions et de leurs changements de statut.</p>

        {loading ? (
          <p>Chargement…</p>
        ) : history.length === 0 ? (
          <p>Aucun historique pour le moment.</p>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Catégorie</th>
                  <th>Produit</th>
                  <th>Fournisseur</th>
                  <th>Lot</th>
                  <th>Statut précédent</th>
                  <th>Nouveau statut</th>
                  <th>Observation</th>
                  <th>Par</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{new Date(h.changedAt).toLocaleString("fr-FR")}</td>
                    <td>{categoryLabel(h.category)}</td>
                    <td>{h.productName}</td>
                    <td>{h.supplier}</td>
                    <td>{h.lotNumber || "—"}</td>
                    <td>
                      {h.fromStatus ? (
                        <span className={`status-badge status-${h.fromStatus.toLowerCase()}`}>
                          {statusLabel(h.fromStatus)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <span className={`status-badge status-${h.toStatus.toLowerCase()}`}>
                        {statusLabel(h.toStatus)}
                      </span>
                    </td>
                    <td>{h.observation || "—"}</td>
                    <td>{h.changedBy ? `${h.changedBy.firstName} ${h.changedBy.lastName}` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
