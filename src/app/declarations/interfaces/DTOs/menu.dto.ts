import { UnitDTO } from "../../dto/UnitDTO";

export interface MenuDTO {
    idMenu: number;
    nombre: string;
    descripcion: string;
    ruta: string;
    icono: string;
    orden: number;
    requiereUnidad: boolean;
    url: boolean;
    urlExterna: boolean;
    menusVisibles: boolean;
    nivel: number;
    idPadre: number| null;
    idCategory?: number;
    idApplication: number;
    idSubApplication?: number;
    subMenus?: MenuDTO[];
    Unit?: UnitDTO[];
  }