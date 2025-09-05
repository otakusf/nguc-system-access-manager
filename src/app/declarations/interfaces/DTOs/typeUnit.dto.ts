export interface TypeUnitDTO {
    idTypeUnit: number;
    codigo?: string;
    nombre: string;
    idTipoUnidadPadre?: number;
    hijos?: TypeUnitDTO[];
}
