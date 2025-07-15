export interface UnitDTO {
  idUnit: number;
  nombre: string;
  descripcion: string;
  bannerId: string;
  tipoUnidadHerencia: string;
  codigoOpen: number;
  fechaCreacion: Date; 
  fechaArranque: Date;
  fechaVigencia: Date;
  webSite: string;
  idUnidadPadre: number;
  idTypeUnit: number;
}

export interface UnitWithSelection extends UnitDTO {
  unidadesSeleccionadas: boolean;
}
