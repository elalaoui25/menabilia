import { useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { MODULES } from "../../modules";

const emptyPermissions = MODULES.reduce(
  (acc, m) => ({ ...acc, [m.key]: { canView: false, canEdit: false } }),
  {}
);

const emptyForm = { name: "", description: "", isAdmin: false, permissions: emptyPermissions };

export function RolesPanel({ roles, onChanged }) {
  const { token } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  function updatePermission(moduleKey, field, value) {
    setForm((f) => ({
      ...f,
      permissions: {
        ...f.permissions,
        [moduleKey]: {
          ...f.permissions[moduleKey],
          [field]: value,
          ...(field === "canEdit" && value ? { canView: true } : {}),
        },
      },
    }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      const permissions = MODULES.filter((m) => form.permissions[m.key].canView).map((m) => ({
        module: m.key,
        canView: form.permissions[m.key].canView,
        canEdit: form.permissions[m.key].canEdit,
      }));

      await apiRequest("/roles", {
        method: "POST",
        token,
        body: {
          name: form.name,
          description: form.description,
          isAdmin: form.isAdmin,
          permissions,
        },
      });
      setForm(emptyForm);
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="panel-grid">
      <section className="card">
        <h2>Rôles</h2>
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Description</th>
                <th>Accès</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role.id}>
                  <td>{role.name}</td>
                  <td>{role.description || "—"}</td>
                  <td>
                    {role.isAdmin
                      ? "Toutes les rubriques"
                      : role.permissions.map((p) => p.module).join(", ") || "Aucun"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Nouveau rôle</h2>
        <form onSubmit={handleCreate} className="stacked-form">
          <label>
            Nom
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label>
            Description
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <label className="checkbox-line">
            <input
              type="checkbox"
              checked={form.isAdmin}
              onChange={(e) => setForm({ ...form, isAdmin: e.target.checked })}
            />
            Accès administrateur complet
          </label>

          {!form.isAdmin && (
            <fieldset>
              <legend>Accès par rubrique</legend>
              {MODULES.map((m) => (
                <div key={m.key} className="permission-row">
                  <span>{m.label}</span>
                  <label className="checkbox-line">
                    <input
                      type="checkbox"
                      checked={form.permissions[m.key].canView}
                      onChange={(e) => updatePermission(m.key, "canView", e.target.checked)}
                    />
                    Voir
                  </label>
                  <label className="checkbox-line">
                    <input
                      type="checkbox"
                      checked={form.permissions[m.key].canEdit}
                      onChange={(e) => updatePermission(m.key, "canEdit", e.target.checked)}
                    />
                    Modifier
                  </label>
                </div>
              ))}
            </fieldset>
          )}

          {error && <p className="error-text">{error}</p>}
          <button className="btn-primary" type="submit">Créer le rôle</button>
        </form>
      </section>
    </div>
  );
}
