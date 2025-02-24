import { Category } from "../models/category";
import { Menu } from "../models/menu";

export interface MenusCategoriasDto {
    menus: Menu[];
    categorias: Category[];
}