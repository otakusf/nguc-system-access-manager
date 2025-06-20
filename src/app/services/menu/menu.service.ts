import { Injectable, signal } from '@angular/core';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { RoleDTO } from '../../declarations/dto/RoleDTO';

@Injectable({
  providedIn: 'root'
})
export class MenuService {


  rootMenu = signal<MenuDTO[] | undefined>(undefined);
  roles = signal<RoleDTO[] | undefined>(undefined);
  allowedRoutes = signal<Set<string> | undefined>(undefined);

  currentMenu = signal<MenuDTO[] | undefined>(undefined);
  parentStack = signal<MenuDTO[]>([]);

  constructor() { }

  popMenu() {
    this.parentStack.update((current) => {
      current.pop()
      return [...current]
    })

    if (this.parentStack().length == 0) {
      this.currentMenu.set(this.rootMenu())
      return
    }

    let currentStack = this.parentStack()
    this.currentMenu.set(currentStack[currentStack.length - 1].subMenus)
  }

  peekCurrentParent() {
    let currentStack = this.parentStack();
    if (currentStack.length == 0)
      return undefined
    return currentStack[currentStack.length - 1]
  }

  prependMenu(menu: MenuDTO) {

    // Since we are prepending in the stack we only
    // need to set the current menu the first time
    if (this.parentStack().length == 0)
      this.currentMenu.set(menu.subMenus!)

    this.parentStack.update((current) => {
      return [menu, ...current]
    })

  }

  setCurrentMenu(parent: MenuDTO) {
    this.parentStack.update((current) => {
      return [...current, parent]
    })
    console.log(this.parentStack())
    this.currentMenu.set(parent.subMenus!);
  }

  // Set rootMenu should be called once during initialization
  // to set the "base" menu. Otherwise throw an error to
  // avoid people using the function incorrectly
  setRootMenu(newMenu: MenuDTO[]) {

    if (this.rootMenu())
      throw new Error("Root menu already set")

    this.currentMenu.set(newMenu)
    // this.menuStack.push(newMenu)
    this.rootMenu.set(newMenu)
  }


  setRoles(roles: RoleDTO[]) {
    this.roles.set(roles)
  }

  setAllowedRoutes(newAllow: Set<string>) {
    this.allowedRoutes.set(newAllow)
  }

}
