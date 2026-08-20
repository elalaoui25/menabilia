import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const emptyForm = { email: "", password: "", firstName: "", lastName: "", roleIds: [] };

export function UsersPanel({ roles }) {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await apiRequest("/users", { token });
      setUsers(data.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleRole(roleId) {
    setForm((f) => ({
      ...f,
      roleIds: f.roleIds.includes(roleId)
        ? f.roleIds.filter((id) => id !== roleId)
        : [...f.roleIds, roleId],
    }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/users", { method: "POST", token, body: form });
      setForm(emptyForm);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleActive(user) {
    await apiRequest(`/users/${user.id}`, {
      method: "PATCH",
      token,
      body: { isActive: !user.isActive },
    });
    loadUsers();
  }

  return (
    <div className="panel-grid">
      <section className="card">
        <h2>Utilisateurs</h2>
        {loading ? (
          <p>Chargement…</p>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Rôles</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.firstName} {u.lastName}</td>
                    <td>{u.email}</td>
                    <td>{u.roles.map((r) => r.name).join(", ") || "—"}</td>
                    <td>{u.isActive ? "Actif" : "Désactivé"}</td>
                    <td>
                      <button className="btn-link" onClick={() => toggleActive(u)}>
                        {u.isActive ? "Désactiver" : "Réactiver"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Nouvel utilisateur</h2>
        <form onSubmit={handleCreate} className="stacked-form">
          <label>
            Prénom
            <input
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
          </label>
          <label>
            Nom
            <input
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              minLength={8}
              required
            />
          </label>

          <fieldset>
            <legend>Rôles</legend>
            {roles.map((role) => (
              <label key={role.id} className="checkbox-line">
                <input
                  type="checkbox"
                  checked={form.roleIds.includes(role.id)}
                  onChange={() => toggleRole(role.id)}
                />
                {role.name}
              </label>
            ))}
          </fieldset>

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit">Créer l'utilisateur</button>
        </form>
      </section>
    </div>
  );
}
