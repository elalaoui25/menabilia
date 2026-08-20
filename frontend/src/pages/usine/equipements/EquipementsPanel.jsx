import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { EquipmentFormModal } from "./EquipmentFormModal";
import { EquipmentDetailModal } from "./EquipmentDetailModal";
import { EQUIPMENT_STATUS_LABELS, EQUIPMENT_STATUS_BADGE } from "./maintenanceLabels";

export function EquipementsPanel({ canEdit }) {
  const { token } = useAuth();
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/equipment", { token });
      setEquipmentList(data.equipment);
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

  useEffect(() => {
    if (selectedId == null) {
      setSelectedEquipment(null);
      return;
    }
    apiRequest(`/equipment/${selectedId}`, { token })
      .then((data) => setSelectedEquipment(data.equipment))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <section className="card">
      <div className="panel-header">
        <h2>Matériel</h2>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            Ajouter un équipement
          </button>
        )}
      </div>
      <p className="detail-muted">Liste du matériel, référence, code et statut.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : equipmentList.length === 0 ? (
        <p>Aucun équipement enregistré pour le moment.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Référence</th>
                <th>Code</th>
                <th>Emplacement</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {equipmentList.map((eq) => (
                <tr key={eq.id} onClick={() => setSelectedId(eq.id)}>
                  <td>{eq.name}</td>
                  <td>{eq.reference || "—"}</td>
                  <td>{eq.code || "—"}</td>
                  <td>{eq.location || "—"}</td>
                  <td>
                    <span className={`status-badge ${EQUIPMENT_STATUS_BADGE[eq.status]}`}>{EQUIPMENT_STATUS_LABELS[eq.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <EquipmentFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selectedEquipment && (
        <EquipmentDetailModal
          equipment={selectedEquipment}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            const data = await apiRequest(`/equipment/${selectedId}`, { token });
            setSelectedEquipment(data.equipment);
            load();
          }}
          onDeleted={() => {
            setSelectedId(null);
            load();
          }}
        />
      )}
    </section>
  );
}
