import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FloatLabelModule } from 'primeng/floatlabel';
import { ChipModule } from 'primeng/chip';
import { StepsModule } from 'primeng/steps';
import { PasswordModule } from 'primeng/password';
import { OrderListModule } from 'primeng/orderlist';
import { TooltipModule } from 'primeng/tooltip';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { SelectButtonModule } from 'primeng/selectbutton';
import { MultiSelectModule } from 'primeng/multiselect';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MenusService } from '../../services/menus.service';
import { CheckboxModule } from 'primeng/checkbox';
import { PanelModule } from 'primeng/panel';
import { ApplicationMenusDTO } from '../../declarations/interfaces/DTOs/applicationMenus.dto';
import { TreeModule } from 'primeng/tree';
import { MessageService, TreeNode } from 'primeng/api';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { CreateMenuRoleDTO } from '../../declarations/interfaces/DTOs/createmenuRole.dto';
import { LoadingFrogComponent } from "../loading-frog/loading-frog/loading-frog.component";
import { forkJoin, of } from 'rxjs';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';
import { RoleService } from '../../services/role/role.service';

@Component({
  selector: 'app-applications-menus',
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DatePickerModule,
    SelectModule,
    BreadcrumbModule,
    ToggleSwitchModule,
    FloatLabelModule,
    ChipModule,
    StepsModule,
    PasswordModule,
    OrderListModule,
    TooltipModule,
    CardModule,
    DialogModule,
    SelectButtonModule,
    MultiSelectModule,
    IconFieldModule,
    InputIconModule,
    CheckboxModule,
    PanelModule,
    TreeModule,
    LoadingFrogComponent
  ],

  templateUrl: './applications-menus.component.html',
  styleUrl: './applications-menus.component.scss'
})

export class ApplicationsMenusComponent {
  applicationMenus: ApplicationMenusDTO[] = [];
  errorMessage: string = '';
  @Output() dataEmitter = new EventEmitter<any>();
  treeMenus: TreeNode[] = [];
  selectedMenus: any[] = [];
  selectedMenusMap: { [idApp: number]: TreeNode<MenuDTO>[] } = {};
  @Input() idRole?: number;
  loadingInfo: boolean = false;
  roleInfo?: RoleDTO;

  constructor(
    private menusService: MenusService,
    private menuRoleService: MenuRoleService,
    private messageService: MessageService,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    this.loadApplicationsWithMenus();
    if (this.idRole !== undefined) {
      this.loadRoleInfo(this.idRole);
    }
  }

  loadApplicationsWithMenus(): void {
    this.loadingInfo = true;

    this.menusService.getApplicationsWithMenus().subscribe({
      next: (data) => {
        this.applicationMenus = data;
        this.loadingInfo = false;

        if (this.idRole !== undefined) {
          this.menuRoleService.findMenusByIdRole(this.idRole).subscribe({
            next: (assignedMenus) => {
              const assignedIds = assignedMenus
                .filter(m => m.idRole === this.idRole)
                .map(m => m.idMenu);

              this.applicationMenus.forEach(app => {
                (app as any).originalAssignedIds = [...assignedIds];
                this.markSelectedMenus(app.menus, assignedIds);
              });
            },

            error: () => {
              this.loadingInfo = false;
              this.errorMessage = 'Error al obtener menús asignados al rol.';
            }
          });
        } else {
          this.loadingInfo = false;
          this.errorMessage = 'No se ha definido un idRole para consultar los menús.';
        }
      },
      error: (err) => {
        this.loadingInfo = false;
        this.errorMessage = err.message || 'Error al cargar los menús.';
      }
    });
  }


  markSelectedMenus(menuList: MenuDTO[], assignedIds: number[]): void {
    menuList.forEach(menu => {

      menu.checked = assignedIds.includes(menu.idMenu);

      if (!menu.idPadre) {

        menu.enabled = true;
      } else {
        menu.enabled = assignedIds.includes(menu.idPadre);
      }

      if (menu.subMenus && menu.subMenus.length > 0) {
        this.markSelectedMenus(menu.subMenus, assignedIds);
      }
    });
  }


  private getAllCheckedMenuIds(menus: MenuDTO[]): number[] {
    const ids: number[] = [];

    menus.forEach(menu => {
      if (menu.checked) {
        ids.push(menu.idMenu);
      }
      if (menu.subMenus && menu.subMenus.length > 0) {
        ids.push(...this.getAllCheckedMenuIds(menu.subMenus));

      }
    });

    return ids;
  }

  onToggleMenu(menu: MenuDTO, app: ApplicationMenusDTO): void {
    if (!menu.idPadre) {

      if (menu.checked) {

        menu.subMenus?.forEach(child => {
          child.enabled = true;
          child.checked = false;

          if (child.subMenus) {
            child.subMenus.forEach(nieto => {
              nieto.enabled = false;
              nieto.checked = false;
            });
          }
        });
      } else {

        this.disableRecursive(menu.subMenus);
      }
    } else {

      const parent = this.getMenuById(app, menu.idPadre);

      if (menu.checked) {

        menu.subMenus?.forEach(nieto => {
          nieto.enabled = true;
          nieto.checked = false;
        });
      } else {

        this.disableRecursive(menu.subMenus);
      }


      if (parent && parent.subMenus) {
        parent.checked = parent.subMenus.some(m => m.checked);
      }
    }
  }

  private disableRecursive(subMenus?: MenuDTO[]): void {
    if (!subMenus) return;
    subMenus.forEach(child => {
      child.checked = false;
      child.enabled = false;
      if (child.subMenus && child.subMenus.length > 0) {
        this.disableRecursive(child.subMenus);
      }
    });
  }



  goHome(): void {
    this.dataEmitter.emit(false);
  }

  saveMenuRole(): void {
    if (!this.idRole) {
      this.errorMessage = 'No se ha recibido un rol válido.';
      return;
    }

    const menusToAssign: CreateMenuRoleDTO[] = [];
    const menusToRemove: number[] = [];

    this.applicationMenus.forEach(app => {
      const tipoAplicacion = app.tipoAplicacion ?? 'WEB';
      const originalAssigned = (app as any).originalAssignedIds || [];

      const availableMenus: MenuDTO[] = [];

      const flattenMenus = (menus: MenuDTO[]) => {
        for (const m of menus) {
          availableMenus.push(m);
          if (m.subMenus && m.subMenus.length > 0) {
            flattenMenus(m.subMenus);
          }
        }
      };
      flattenMenus(app.menus);

      const assignList = availableMenus.filter(
        m => m.checked && !originalAssigned.includes(m.idMenu)
      );
      const removeList = availableMenus.filter(
        m => !m.checked && originalAssigned.includes(m.idMenu)
      );

      assignList.forEach(menu => {
        menusToAssign.push({
          idMenu: menu.idMenu,
          idRole: this.idRole!,
          tipoAplicacion
        });
      });

      menusToRemove.push(...removeList.map(m => m.idMenu));
    });

    if (menusToAssign.length === 0 && menusToRemove.length === 0) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'info',
        summary: 'Info',
        detail: 'No hay cambios para aplicar.'
      });
      return;
    }

    const requests = [];
    if (menusToAssign.length > 0) {
      requests.push(this.menuRoleService.createMenuRoleList(menusToAssign));
    }

    if (menusToRemove.length > 0) {
      requests.push(this.menuRoleService.deleteByMenusAndRole(this.idRole!, menusToRemove));
    }

    forkJoin(requests).subscribe({
      next: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Éxito',
          detail: 'Cambios aplicados correctamente.'
        });
        this.dataEmitter.emit(false);
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'Ocurrió un error al aplicar los cambios.'
        });
      }
    });
  }


  getMenuById(app: ApplicationMenusDTO, idMenu: number): MenuDTO | undefined {
    return app.menus.find(m => m.idMenu === idMenu);
  }

  loadRoleInfo(id: number): void {
    this.roleService.getRoleById(id).subscribe({
      next: (role) => {
        this.roleInfo = role;
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo obtener la información del rol.'
        });
      }
    });
  }


  getFlatMenus(app: ApplicationMenusDTO): MenuDTO[] {
    const flat: MenuDTO[] = [];

    const flatten = (menus: MenuDTO[], level: number = 0) => {
      for (const menu of menus) {
        (menu as any).__nivelVisual = level;
        flat.push(menu);
        if (menu.subMenus && menu.subMenus.length > 0) {
          flatten(menu.subMenus, level + 1);
        }
      }
    };

    flatten(app.menus);
    return flat;
  }


  isMenuDisabled(menu: MenuDTO, app: ApplicationMenusDTO): boolean {
    if (!menu.idPadre) {
      return false;
    }
    const parent = this.getMenuById(app, menu.idPadre);

    if (!parent) {
      return true;
    }

    const wasOriginallyAssigned = (app as any).originalAssignedIds?.includes(menu.idMenu) || false;
    if (wasOriginallyAssigned) {
      return false;
    }
    return !parent.checked;
  }

  isMenuDisabledHybrid(menu: MenuDTO, app: ApplicationMenusDTO): boolean {
    if (!menu.hasOwnProperty('enabled')) {
      return this.isMenuDisabled(menu, app);
    }

    if (menu.enabled) {
      return false;
    }

    const wasOriginallyAssigned = (app as any).originalAssignedIds?.includes(menu.idMenu) || false;
    return !wasOriginallyAssigned;
  }
}
