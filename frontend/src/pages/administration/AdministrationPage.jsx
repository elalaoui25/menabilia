import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { UsersPanel } from "./UsersPanel";
import { RolesPanel } from "./RolesPanel";

export function AdministrationPage() {
  const { token } = useAuth();
  const [tab, setTab] = useState("users");
  const [roles, setRoles] = useState([]);

  async function loadRoles() {
    const data = await apiRequest("/roles", { token });
    setRoles(data.roles);
  }

  useEffect(() => {
    loadRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="tabs">
        <button
          className={`tab${tab === "users" ? " active" : ""}`}
          onClick={() => setTab("users")}
        >
          Utilisateurs
        </button>
        <button
          className={`tab${tab === "roles" ? " active" : ""}`}
          onClick={() => setTab("roles")}
        >
          Rôles
        </button>
      </div>

      {tab === "users" ? (
        <UsersPanel roles={roles} />
      ) : (
        <RolesPanel roles={roles} onChanged={loadRoles} />
      )}
    </div>
  );
}
