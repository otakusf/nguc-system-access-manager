interface Menu {
    idMenu: number;
    nombre: string;
    descripcion: string;
    ruta: string;
    icono: string;
    orden: number;
    requiereUnidad: boolean;
    tieneUrl: boolean;
    urlExterna: string;
    menusVisibles: boolean;
    nivel: number;
    idPadre: number;
    idCategoria: number; // Opcional 
    idAplicacion: number;
    idSubAplicacion: number; // Opcional
}