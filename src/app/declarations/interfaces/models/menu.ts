export interface Menu {
    idMenu: number;
    nombre: string;
    descripcion: string;
    ruta: string;
    icono: string;
    orden: number;
    requiereUnidad: boolean;
    tieneUrl: boolean;
    urlExterna: boolean;
    menusVisibles: boolean;
    nivel: number;
    idPadre: number;
    idCategory: number;
    idApplication: number;
    idSubApplication: number;
  }