import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { DeviceDetailModal } from "./DeviceDetailModal";
import { ALERT_LABELS, ALERT_BADGE_CLASS } from "./alertLevels";

const ALERT_PRIORITY = { EN_RETARD: 0, BIENTOT: 1, AUCUN_ETALONNAGE: 2 };

export function AlertesPanel({ canEdit }) {
  const { token } = useAuth();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDevice, setSelectedDevice] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/devices", { token });
      setDevices(data.devices);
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
      setSelectedDevice(null);
      return;
    }
    apiRequest(`/devices/${selectedId}`, { token })
      .then((data) => setSelectedDevice(data.device))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const alerts = devices
    .filter((d) => d.alertLevel in ALERT_PRIORITY)
    .sort((a, b) => ALERT_PRIORITY[a.alertLevel] - ALERT_PRIORITY[b.alertLevel]);

  return (
    <section className="card">
      <h2>Alertes d'étalonnage</h2>
      <p className="detail-muted">Appareils en retard, bientôt dus ou jamais étalonnés.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : alerts.length === 0 ? (
        <p>Aucune alerte : tous les appareils sont à jour.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Emplacement</th>
                <th>Prochaine échéance</th>
                <th>Alerte</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((d) => (
                <tr key={d.id} onClick={() => setSelectedId(d.id)}>
                  <td>{d.name}</td>
                  <td>{d.location || "—"}</td>
                  <td>{d.nextCalibrationDate ? new Date(d.nextCalibrationDate).toLocaleDateString("fr-FR") : "—"}</td>
                  <td>
                    <span className={`status-badge ${ALERT_BADGE_CLASS[d.alertLevel]}`}>{ALERT_LABELS[d.alertLevel]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedDevice && (
        <DeviceDetailModal
          device={selectedDevice}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            const data = await apiRequest(`/devices/${selectedId}`, { token });
            setSelectedDevice(data.device);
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
