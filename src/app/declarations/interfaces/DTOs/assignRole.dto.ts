
export interface AssignRoleDTO {
  idAssignRole?: number | null;
  tipo: string;
  idRole?: number | null;
  nombreRol?: string;
  descripcionRol?: string;
  idApplication: number;
  idUnit?: number | null;
}