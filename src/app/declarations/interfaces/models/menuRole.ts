import { Unit } from "./unit";

export interface MenuRole {
    idMenuRole: number;
    idMenu: number;
    idRole: number;
    tipoAplicacion: string;
    requiereUnidad: boolean;
    units: Unit[];
  }