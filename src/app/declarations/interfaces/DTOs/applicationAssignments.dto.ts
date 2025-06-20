import { UserRoleUnitDTO } from "./userRoleUnit.dto";


export interface ApplicationAssignmentsDTO {
  idApplication: number;
  nombreAplicacion: string;
  asignaciones: UserRoleUnitDTO[];
}