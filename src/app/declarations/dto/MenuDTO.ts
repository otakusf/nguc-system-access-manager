import { UnitDTO } from "./UnitDTO";

export type MenuDTO = {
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
  idPadre: number;
  idApplication: number;
  unit?: UnitDTO[];
  subMenus?: | MenuDTO[];
};