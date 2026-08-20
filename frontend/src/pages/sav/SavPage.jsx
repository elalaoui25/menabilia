import { useAuth } from "../../context/AuthContext";
import { canEditModule } from "../../modules";
import { LeavePanel } from "../usine/personnel/LeavePanel";

export function SavPage() {
  const { user } = useAuth();
  const canEdit = canEditModule(user, "SAV");

  return (
    <div>
      <LeavePanel
        canEdit={canEdit}
        filterEmployeeCategory="SAV"
        title="Congés & absences — SAV"
        description="Déposez une demande de congé ou une absence pour un employé du SAV. Traitement et validation dans Gestion du personnel."
      />
    </div>
  );
}
