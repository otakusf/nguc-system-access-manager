export interface UserRoleUnitDTO {
  idUserRoleUnit?: number;
  idApplication: number;
  nombreAplicacion?: string;
  idUnit: number ;
  nombreUnidad?: string;
  idRole: number;
  nombreRol?: string;
  email: string;
  tipoAplicacion?: string;
  unidadesSeleccionadas?: number[];
}
