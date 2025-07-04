import { MenuDTO } from "../../dto/MenuDTO";

export interface ApplicationMenusDTO {
  idApplication: number;
  nombreAplicacion: string;
  menus: MenuDTO[];
}