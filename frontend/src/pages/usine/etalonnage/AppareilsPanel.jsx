import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { DeviceFormModal } from "./DeviceFormModal";
import { DeviceDetailModal } from "./DeviceDetailModal";
import { ALERT_LABELS, ALERT_BADGE_CLASS } from "./alertLevels";

export function AppareilsPanel({ canEdit }) {
  const { token } = useAuth();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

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

  async function loadSelected() {
    if (!selectedId) return null;
    const data = await apiRequest(`/devices/${selectedId}`, { token });
    return data.device;
  }

  const [selectedDevice, setSelectedDevice] = useState(null);

  useEffect(() => {
    if (selectedId == null) {
      setSelectedDevice(null);
      return;
    }
    loadSelected().then(setSelectedDevice).catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <section className="card">
      <div className="panel-header">
        <h2>Appareils de mesure</h2>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            Ajouter un appareil
          </button>
        )}
      </div>
      <p className="detail-muted">Suivi des appareils de mesure et de leurs échéances d'étalonnage.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : devices.length === 0 ? (
        <p>Aucun appareil enregistré pour le moment.</p>
      ) : (
        <div className="table-scroll">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Référence</th>
                <th>Emplacement</th>
                <th>Dernier étalonnage</th>
                <th>Prochaine échéance</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((d) => (
                <tr key={d.id} onClick={() => setSelectedId(d.id)}>
                  <td>{d.name}</td>
                  <td>{d.reference || "—"}</td>
                  <td>{d.location || "—"}</td>
                  <td>{d.lastCalibrationDate ? new Date(d.lastCalibrationDate).toLocaleDateString("fr-FR") : "—"}</td>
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

      {showCreate && (
        <DeviceFormModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {selectedDevice && (
        <DeviceDetailModal
          device={selectedDevice}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onChanged={async () => {
            setSelectedDevice(await loadSelected());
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
