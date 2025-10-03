import { UserDTO } from "./user.dto";

export interface UserWithAssignments extends UserDTO {
  asignado?: boolean;
  unidadesAsignadas: number[];
  unidadesSeleccionadas?: number[];
  selected?: boolean;
  roleUnitsMap?: { [roleId: number]: number[] };
}