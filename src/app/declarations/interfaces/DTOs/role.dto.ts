import { UnitDTO } from "./unit.dto";

export interface RoleDTO {
    idRole: number;
    nombre: string;
    descripcion: string;
    units?: UnitDTO[];
    asignado?: boolean;
  }