import { Component, input, output } from '@angular/core';
import { AccordionModule } from 'primeng/accordion';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { UnitInfoService } from '../../services/unit-info/unit-info.service';
import { Router, RouterModule } from '@angular/router';
import { MenuDTO } from '../../declarations/dto/MenuDTO';
import { PopoverModule } from 'primeng/popover';
import { MenuService } from '../../services/menu/menu.service';
import { TooltipModule } from 'primeng/tooltip';
import { TieredMenuModule } from 'primeng/tieredmenu';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'menu-entry',
  standalone: true,
  imports: [
    AccordionModule,
    RouterModule,
    ButtonModule,
    PopoverModule,
    CommonModule,
    TooltipModule,
    TieredMenuModule
  ],
  templateUrl: './menu-entry.component.html',
  styleUrl: './menu-entry.component.scss'
})
export class MenuEntryComponent {

  menuData = input.required<MenuDTO>();
  parentOnly = input<boolean>(false);
  tieredMenuItems: MenuItem[] | undefined = undefined;
  tieredMenuRegistry: { [key: string]: MenuDTO } = {};

  onNavigate = output<MenuDTO>();

  // Since this use of the accordeon is unusual,
  // is better to use scoped tokens
  accordeonTheme = {
    header: {
      color: '{text.color}',
      hoverColor: '{text.color}',
      activeColor: '{text.color}',
      padding: '0.25rem 0.25rem 0.25rem 0.75rem',
      fontWeight: '600',
      borderRadius: '0',
      borderWidth: '0',
      borderColor: '{content.border.color}',
      background: '{gray.100}',
      hoverBackground: '{gray.100}',
      activeBackground: '{gray.100}',
      activeHoverBackground: '{gray.100}',
      focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '-1px',
        shadow: '{focus.ring.shadow}'
      },
      toggleIcon: {
        color: '{text.muted.color}',
        hoverColor: '{text.color}',
        activeColor: '{text.color}',
        activeHoverColor: '{text.color}'
      },
      first: {
        topBorderRadius: '{content.border.radius}',
        borderWidth: '0'
      },
      last: {
        bottomBorderRadius: '{content.border.radius}',
        activeBottomBorderRadius: '0'
      }
    },
    content: {
      borderWidth: '0',
      borderColor: '{content.border.color}',
      background: '{gray.100}',
      color: '{text.color}',
      padding: '0 0.75rem 0.75rem 0.75rem'
    },
    panel: {
      borderWidth: '0'
    }
  }

  popoverTheme = {
    gutter: '0px',
    content: {
      padding: '0'
    }

  }

  get tieredMenu(): MenuItem[] {

    if (!this.tieredMenuItems)
      this.tieredMenuItems = this.menuData().subMenus!.map((subMenu) => this.buildTieredMenu(subMenu)).filter((menu) => menu != undefined)

    return this.tieredMenuItems
  }

  get active() {
    return this.router.url.endsWith(this.menuData()?.ruta!);
  }

  constructor(
    private readonly unitInfoService: UnitInfoService,
    readonly router: Router,
    private readonly menuService: MenuService,
  ) {


  }

  ngOnInit() {
  }


  subMenuActive(menu: MenuDTO) {
    return this.router.url.endsWith(menu.ruta!);
  }

  buildTieredIconClass(menu: MenuItem) {
    if (this.isMaterialTieredIcon(menu))
      return 'icon material-icons material-symbols-outlined';

    return `icon pi ${menu.icon!}`;
  }

  isMaterialTieredIcon(menu: MenuItem) {
    let icon = menu.icon!;
    return !icon.startsWith('pi-');
  }

  buildIconClass(menu?: MenuDTO) {
    let localMenu = menu;

    if (!localMenu)
      localMenu = this.menuData()!

    if (this.isMaterialIcon(localMenu))
      return 'icon material-icons material-symbols-outlined';

    return `icon pi ${localMenu.icono}`;
  }


  isMaterialIcon(menu: MenuDTO) {
    let icon = menu.icono;
    return !icon.startsWith('pi-');
  }

  onMenuClick(menu: MenuDTO) {

    let currentParent = this.menuService.peekCurrentParent();

    // If the menu clicket matches the current parent that means that the current menu
    // includes the parent and is accesible
    if (menu.subMenus && menu.subMenus.length > 0 && currentParent?.idMenu != menu.idMenu) {

      let subMenuVisibleCount = menu.subMenus.reduce<number>((prev, curr) => {
        if (curr.menusVisibles)
          return prev + 1
        return prev
      }, 0)

      if (subMenuVisibleCount > 0) {
        this.menuService.setCurrentMenu(menu);
        return
      }
    }

    this.redirect(menu);

  }

  navigateFromTieredMenu(menuItem: MenuItem) {
    let menu = this.tieredMenuRegistry[menuItem.routerLink!]
    this.onNavigate.emit(menu);
  }

  redirect(menu: MenuDTO) {
    this.onNavigate.emit(menu);

    if (menu.unit && menu.unit.length == 1) {
      // When setting a list, the current route will be set as undefinded
      this.unitInfoService.setUnitList(menu.unit);
      // Since there is only one unit we better just set it
      this.unitInfoService.setCurrentUnit(menu.unit[0]);
      // Redirect to the URL
      this.router.navigate([menu.ruta]);
      return;
    }

    if (menu.unit && menu.unit.length > 1) {
      // When setting a list, the current route will be set as undefinded
      // With multiple units we dont set a unit as default
      this.unitInfoService.setUnitList(menu.unit);
      // Redirect to the URL
      this.router.navigate([menu.ruta]);
      return;
    }

    // When we have 0 units is better to clean everything
    this.unitInfoService.setUnitList([]);
    this.unitInfoService.setCurrentUnit(undefined);
    // Redirect to the URL
    this.router.navigate([menu.ruta]);

  }

  buildTieredMenu(menu: MenuDTO) {

    if (!menu.menusVisibles)
      return undefined

    let menuItem: MenuItem = {
      label: menu.nombre,
      icon: menu.icono
    }

    if (menu.subMenus && menu.subMenus.length > 0) {
      let subMenus = menu.subMenus.map((subMenu) => this.buildTieredMenu(subMenu)).filter((menu) => menu != undefined)

      // If there is no visible submenu then we can use the menu as a direct link
      // so there is no point having the menu as its own child
      if (menu.url && menu.ruta != '' && subMenus.length > 0) {
        let selfSubMenu: MenuItem = {
          label: menu.nombre,
          icon: menu.icono,
          routerLink: menu.ruta
        }
        subMenus = [selfSubMenu, ...subMenus]
        this.tieredMenuRegistry[menu.ruta] = menu
      }
      menuItem.items = subMenus;
    }

    // Check if we should add the link to enable routing from the tiered menu
    if (menu.url && menu.ruta != '' &&
      // This is a bit hard to see so let me explain. If we dont have submenus then we are good to go to just use the menu with the router
      // The same goes if we have submenus == 0, that means we are a just using the menu as a link
      // But if the have submenus but none of those should be visible in the UI then we can use the route as a direct link
      (!menu.subMenus || menu.subMenus.length == 0 || menu.subMenus.reduce((prev, current) => current.menusVisibles ? prev + 1 : prev, 0) == 0)) {
      this.tieredMenuRegistry[menu.ruta] = menu
      menuItem.routerLink = menu.ruta
    }

    return menuItem

  }

}

