import { MenuDTO } from "./menu.dto";


export interface ApplicationMenusDTO {
  idApplication: number;
  nombreAplicacion: string;
  menus: MenuDTO[];
  tipoAplicacion: string; 
}