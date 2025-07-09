import { UserDTO } from "./user.dto";

export interface UserWithAssignments extends UserDTO {
  asignado?: boolean;
  unidadesAsignadas?: number[];
   selected?: boolean; 
  }