import { UnitDTO } from "../../dto/UnitDTO";

export interface MenuDTO {
    idMenu:  number;
    nombre: string;
    descripcion: string;
    ruta: string;
    icono: string;
    orden: number;
    url: boolean;
    urlExterna: boolean;
    menusVisibles: boolean;
    nivel: number;
    idPadre: number| null;
    idCategory?: number | null;
    idApplication: number;
    idSubApplication?: number | null;
    subMenus?: MenuDTO[];
    Unit?: UnitDTO[];
    checked?: boolean;
    enabled?: boolean; 
    __nivelVisual?: number;
  }
