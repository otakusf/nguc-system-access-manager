import { MenuDTO } from "../../dto/MenuDTO";
import { SubApplicationDTO } from "./subApplications.dto";

export interface ApplicationDTO {
    idApplication: number;
    nombre: string;
    descripcion: string;
    codigoApp: string;
    url: string;
    urlAlternativo: string;
    subDominio: string;
    urlImagen: string;
    visiblePublico: boolean;
    vistaIconos: boolean;
    menus: MenuDTO[];
    subApplications: SubApplicationDTO[];
  }
