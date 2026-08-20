import { useAuth } from "../../context/AuthContext";
import { canEditModule } from "../../modules";
import { LeavePanel } from "../usine/personnel/LeavePanel";

export function DepotPage() {
  const { user } = useAuth();
  const canEdit = canEditModule(user, "DEPOT");

  return (
    <div>
      <LeavePanel
        canEdit={canEdit}
        filterEmployeeCategory="STOCK"
        title="Congés & absences — Dépôt"
        description="Déposez une demande de congé ou une absence pour un employé du dépôt. Traitement et validation dans Gestion du personnel."
      />
    </div>
  );
}
