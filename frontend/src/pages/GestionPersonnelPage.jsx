import { useAuth } from "../context/AuthContext";
import { canEditModule } from "../modules";
import { PersonnelChapterFolder } from "./usine/PersonnelChapterFolder";

export function GestionPersonnelPage() {
  const { user } = useAuth();
  const canEdit = canEditModule(user, "USINE");

  return <PersonnelChapterFolder canEdit={canEdit} />;
}
