import { Injectable, signal } from '@angular/core';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { RoleDTO } from '../../declarations/dto/RoleDTO';

@Injectable({
  providedIn: 'root'
})
export class MenuService {


  menu = signal<MenuDTO[] | undefined >(undefined);
  roles = signal<RoleDTO[] | undefined >(undefined);
  allowedRoutes = signal<Set<string> | undefined >(undefined);

  constructor() { }

  setMenu(newMenu: MenuDTO[]){
    this.menu.set(newMenu)
  }

  setRoles(roles: RoleDTO[]){
    this.roles.set(roles)
  }

  setAllowedRoutes(newAllow:Set<string> ){
    this.allowedRoutes.set(newAllow)
  }
}
