import { MenuDTO } from "../../dto/MenuDTO";

export interface SubApplicationDTO {
    idSubApplication: number;
    nombre: string;
    descripcion: string;
    codigoApp: string;
    url: string;
    urlAlternativo: string;
    urlImagen: string;
    visiblePublico: boolean;
    idApplication: number;
    idClassification: number;
    menus: MenuDTO[];
  }