import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { ZoneFormModal } from "./ZoneFormModal";

export function ZonesPanel({ canEdit }) {
  const { token } = useAuth();
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/locaux/zones", { token });
      setZones(data.zones);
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

  async function handleDelete(zone) {
    if (!window.confirm(`Supprimer la zone « ${zone.name} » ?`)) return;
    setError("");
    try {
      await apiRequest(`/locaux/zones/${zone.id}`, { method: "DELETE", token });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <section className="card">
        <div className="panel-header">
          <h2>Zones de l'usine</h2>
          {canEdit && (
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              Ajouter une zone
            </button>
          )}
        </div>
        <p className="detail-muted">Découpage physique de l'usine (locaux), utilisé pour définir les zones d'accès autorisées de chaque employé dans sa fiche Personnel.</p>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <p>Chargement…</p>
        ) : zones.length === 0 ? (
          <p>Aucune zone définie.</p>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Description</th>
                  {canEdit && <th></th>}
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => (
                  <tr key={z.id}>
                    <td>{z.name}</td>
                    <td>{z.description || "—"}</td>
                    {canEdit && (
                      <td>
                        <button type="button" className="btn-link" onClick={() => setEditing(z)}>Modifier</button>
                        <button type="button" className="btn-link" style={{ marginLeft: "0.75rem" }} onClick={() => handleDelete(z)}>Supprimer</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreate && (
        <ZoneFormModal
          onClose={() => setShowCreate(false)}
          onSaved={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}

      {editing && (
        <ZoneFormModal
          zone={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}
