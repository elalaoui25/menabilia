import { useEffect, useState } from "react";
import { apiRequest } from "../../../api/client";
import { useAuth } from "../../../context/AuthContext";
import { AttendeeEvalModal } from "./AttendeeEvalModal";

export function EvaluationsPanel({ canEdit }) {
  const { token } = useAuth();
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null); // { attendeeId, form }

  async function load() {
    setLoading(true);
    try {
      const data = await apiRequest("/formation/attendees", { token });
      setAttendees(data.attendees);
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
    <section className="card">
      <h2>Évaluations des formations</h2>
      <p className="detail-muted">Évaluation à chaud et à froid de chaque participant, pour toutes les formations réalisées.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Chargement…</p>
      ) : attendees.length === 0 ? (
        <p>Aucune formation réalisée avec participants pour le moment.</p>
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Module</th>
                <th>Date de session</th>
                <th>Participant</th>
                <th>Évaluation à chaud</th>
                <th>Évaluation à froid</th>
              </tr>
            </thead>
            <tbody>
              {attendees.map((a) => (
                <tr key={a.id}>
                  <td>{a.session.module.title}</td>
                  <td>{new Date(a.session.sessionDate).toLocaleDateString("fr-FR")}</td>
                  <td>{a.employee.firstName} {a.employee.lastName}</td>
                  <td>
                    <span className={`status-badge ${a.hotEvalDate ? "status-valide" : "status-en_attente"}`}>
                      {a.hotEvalDate ? new Date(a.hotEvalDate).toLocaleDateString("fr-FR") : "Non renseignée"}
                    </span>
                    {canEdit && (
                      <button type="button" className="btn-link" style={{ marginLeft: "0.5rem" }} onClick={() => setSelected({ attendeeId: a.id, form: "hot" })}>
                        {a.hotEvalDate ? "Modifier" : "Évaluer"}
                      </button>
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${a.coldEvalDate ? "status-valide" : "status-en_attente"}`}>
                      {a.coldEvalDate ? new Date(a.coldEvalDate).toLocaleDateString("fr-FR") : "Non renseignée"}
                    </span>
                    {canEdit && (
                      <button type="button" className="btn-link" style={{ marginLeft: "0.5rem" }} onClick={() => setSelected({ attendeeId: a.id, form: "cold" })}>
                        {a.coldEvalDate ? "Modifier" : "Évaluer"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <AttendeeEvalModal
          attendeeId={selected.attendeeId}
          initialForm={selected.form}
          canEdit={canEdit}
          onClose={() => setSelected(null)}
          onChanged={load}
        />
      )}
    </section>
  );
}
