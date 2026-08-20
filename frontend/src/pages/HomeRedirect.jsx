import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { MODULES, hasModuleAccess } from "../modules";

export function HomeRedirect() {
  const { user } = useAuth();
  const first = MODULES.find((m) => hasModuleAccess(user, m.key));

  if (!first) {
    return (
      <div className="placeholder-page">
        <h1>Bienvenue {user?.firstName}</h1>
        <p>
          Ton compte n'a pour l'instant accès à aucune rubrique. Un administrateur doit t'attribuer
          un rôle depuis le module Administration.
        </p>
      </div>
    );
  }

  return <Navigate to={first.path} replace />;
}
