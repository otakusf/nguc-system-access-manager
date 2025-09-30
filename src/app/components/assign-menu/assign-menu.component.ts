import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, signal } from '@angular/core';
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
import { MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { MenusService } from '../../services/menus.service';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { ApplicationService } from '../../services/application/application.service';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';
import { MenuRoleDTO } from '../../declarations/interfaces/DTOs/menuRole.dto';
import { CheckboxModule } from 'primeng/checkbox';
import { RoleService } from '../../services/role/role.service';
import { PanelModule } from 'primeng/panel';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';

@Component({
  selector: 'assign-menu',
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
    PanelModule
  ],
  templateUrl: './assign-menu.component.html',
  styleUrl: './assign-menu.component.scss'
})
export class AssignMenuComponent {
  idRole!: number;
  idApplication!: number;
  selectedMenuId: number | null = null;
  applicationInfo?: ApplicationDTO;
  roleInfo?: RoleDTO;
  availableMenus = signal<MenuDTO[]>([]);
  selectedMenus = signal<MenuDTO[]>([]);
  assignedMenus: number[] = [];


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private menuRoleService: MenuRoleService,
    private menusService: MenusService,
    private messageService: MessageService,
    private applicationService: ApplicationService,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.idRole = +params['idRole'];
    });

    this.route.queryParams.subscribe(params => {
      this.idApplication = +params['idApplication'];
      if (this.idApplication) {
        this.fetchMenusForApplication(this.idApplication);
      }
    });

    this.loadApplicationInfo(this.idApplication);
    this.loadRoleInfo(this.idRole);
  }


  assignMenu(): void {
    if (!this.selectedMenuId) return;

    const dto: MenuRoleDTO = {
      idMenuRole: 0,
      idMenu: this.selectedMenuId,
      nombreMenu: '',
      idRole: this.idRole,
      nombreRole: '',
      tipoAplicacion: 'WEB'
    };

    this.menuRoleService.createMenuRole(dto).subscribe({
      next: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Menú asignado al rol correctamente.' });
        this.router.navigate(['/role', this.idApplication]);
      },
      error: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo asignar el menú.' });
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/role', this.idApplication]);
  }

  private flattenMenus(menus: MenuDTO[], parentId: number | null = null, nivel: number = 0): MenuDTO[] {
    let flat: MenuDTO[] = [];

    menus.forEach(menu => {
      menu.idPadre = parentId;
      menu.nivel = nivel;
      flat.push(menu);

      if (menu.subMenus && menu.subMenus.length > 0) {
        flat = flat.concat(this.flattenMenus(menu.subMenus, menu.idMenu, nivel + 1));
      }
    });

    return flat;
  }

 fetchMenusForApplication(idApplication: number): void {

  this.menusService.getMenusAndSubMenusByApplication(idApplication).subscribe({
    next: (menus) => {
      const flatMenus = this.flattenMenus(menus);

      this.menuRoleService.findMenusByRoleAndApplication(this.idRole, idApplication).subscribe({
        next: (assigned) => {
          if (assigned && assigned.length > 0) {
            this.assignedMenus = assigned.map(m => m.idMenu);

            flatMenus.forEach(menu => {
              menu.checked = this.assignedMenus.includes(menu.idMenu);
            });
          } else {

            flatMenus.forEach(menu => (menu.checked = false));
          }


          this.availableMenus.set(flatMenus);
        },
        error: () => {

          flatMenus.forEach(menu => (menu.checked = false));
          this.availableMenus.set(flatMenus);

          this.messageService.add({
            key: 'layout-toast',
            severity: 'warn',
            summary: 'Advertencia',
            detail: 'No existen menús asignados para este rol.'
          });
        }
      });
    },
    error: () => {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar los menús de la aplicación.'
      });
    }
  });
}


  loadApplicationInfo(id: number): void {
    this.applicationService.getApplicationById(id).subscribe({
      next: (app) => {
        this.applicationInfo = app;
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo obtener la información del aplicativo.'
        });
      }
    });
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

  goBackToApplications(): void {
    this.router.navigate(['/application']);
    this.messageService.add({ key: 'layout-toast', severity: 'info', summary: 'Información', detail: 'Volviendo a la lista de aplicaciones.' });
  }

  onAgregateMenu(): void {
    const menus = this.availableMenus();
    const menusToAssign = menus.filter(m => m.checked && !this.assignedMenus.includes(m.idMenu));
    const menusToRemove = menus.filter(m => !m.checked && this.assignedMenus.includes(m.idMenu)).map(m => m.idMenu);

    if (menusToAssign.length > 0) {
      const dtos: MenuRoleDTO[] = menusToAssign.map(menu => ({
        idMenuRole: 0,
        idMenu: menu.idMenu,
        nombreMenu: menu.nombre,
        idRole: this.idRole,
        nombreRole: '',
        tipoAplicacion: 'WEB'
      }));

      this.menuRoleService.createMenuRoleList(dtos).subscribe({
        next: () => {
          this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Success', detail: 'Menús asignados correctamente.' });
          this.fetchMenusForApplication(this.idApplication);
          this.router.navigate(['/role', this.idApplication]);
        },
        error: () => {
          this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'Fallo al asignar menús.' });
        }
      });
    }

    if (menusToRemove.length > 0) {
      this.menuRoleService.deleteByMenusAndRole(this.idRole, menusToRemove).subscribe({
        next: () => {
          this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Success', detail: 'Menu eliminado correctamente' });
          this.fetchMenusForApplication(this.idApplication);
          this.router.navigate(['/role', this.idApplication]);
        },
        error: () => {
          this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo eliminar el Menu' });
        }
      });
    }

    if (menusToAssign.length === 0 && menusToRemove.length === 0) {
      this.messageService.add({ key: 'layout-toast', severity: 'info', summary: 'Info', detail: 'No changes to apply.' });
    }
  }

  goMenuRole() {
    this.router.navigate(['/role', this.idApplication]);
    this.messageService.add({
      key: 'layout-toast',
      severity: 'info',
      summary: 'Información',
      detail: 'Volviendo a la lista de roles.'
    });
  }

 onToggleMenu(menu: MenuDTO): void {
  const allMenus = this.availableMenus();

  if (!menu.idPadre) {

    if (menu.checked) {
      this.enableChildren(menu, allMenus);
    } else {
      this.disableChildren(menu, allMenus);
    }
  } else {

    if (menu.checked) {
      this.enableChildren(menu, allMenus);
    } else {
      this.disableChildren(menu, allMenus);
    }

    this.updateParentCheck(menu.idPadre, allMenus);
  }
}

private enableChildren(menu: MenuDTO, allMenus: MenuDTO[]): void {
  const children = allMenus.filter(m => m.idPadre === menu.idMenu);
  children.forEach(child => {
    child.enabled = true;   
    child.checked = false;  
  });
}

private disableChildren(menu: MenuDTO, allMenus: MenuDTO[]): void {
  const children = allMenus.filter(m => m.idPadre === menu.idMenu);
  children.forEach(child => {
    child.checked = false;
    child.enabled = false;
    this.disableChildren(child, allMenus); 
  });
}

private updateParentCheck(idPadre: number, allMenus: MenuDTO[]): void {
  const parent = allMenus.find(m => m.idMenu === idPadre);
  if (!parent) return;

  const siblings = allMenus.filter(m => m.idPadre === idPadre);
  parent.checked = siblings.some(s => s.checked);

  if (parent.idPadre) {
    this.updateParentCheck(parent.idPadre, allMenus); 
  }
}

isMenuDisabled(menu: MenuDTO): boolean {
  if (!menu.idPadre) return false;

  const parent = this.availableMenus().find(m => m.idMenu === menu.idPadre);
  return !(parent?.checked);
}




}
