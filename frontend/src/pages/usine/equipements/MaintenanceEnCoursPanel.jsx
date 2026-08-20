import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { EquipmentDetailModal } from "./EquipmentDetailModal";
import {
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_STATUS_BADGE,
  MAINTENANCE_TYPE_LABELS,
  MAINTENANCE_TYPE_BADGE,
  MAINTENANCE_STATUS_LABELS,
  MAINTENANCE_STATUS_BADGE,
} from "./maintenanceLabels";

export function MaintenanceEnCoursPanel({ canEdit }) {
  const { token } = useAuth();
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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

  const rows = equipmentList
    .map((eq) => ({ equipment: eq, pending: (eq.maintenanceRecords || []).filter((r) => r.status !== "TERMINEE") }))
    .filter((row) => row.equipment.status === "EN_PANNE" || row.pending.length > 0);

  return (
    <section className="card">
      <h2>Maintenance en cours</h2>
      <p className="detail-muted">Pannes en cours de réparation et maintenances préventives planifiées.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : rows.length === 0 ? (
        <p>Aucune intervention en cours : tout le matériel est opérationnel.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Équipement</th>
                <th>Statut équipement</th>
                <th>Interventions en cours</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ equipment, pending }) => (
                <tr key={equipment.id} onClick={() => setSelectedId(equipment.id)}>
                  <td>{equipment.name}</td>
                  <td>
                    <span className={`status-badge ${EQUIPMENT_STATUS_BADGE[equipment.status]}`}>{EQUIPMENT_STATUS_LABELS[equipment.status]}</span>
                  </td>
                  <td>
                    {pending.map((r) => (
                      <span key={r.id} style={{ marginRight: "0.4rem" }}>
                        <span className={`status-badge ${MAINTENANCE_TYPE_BADGE[r.type]}`}>{MAINTENANCE_TYPE_LABELS[r.type]}</span>{" "}
                        <span className={`status-badge ${MAINTENANCE_STATUS_BADGE[r.status]}`}>{MAINTENANCE_STATUS_LABELS[r.status]}</span>
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
