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


  // fetchMenusForApplication(idApplication: number): void {
  //   this.menuRoleService.findMenusByRoleAndApplication(this.idRole, idApplication).subscribe({
  //     next: (assigned) => {
  //       this.assignedMenus = assigned.map(m => m.idMenu);

  //       this.menusService.getMenusAndSubMenusByApplication(idApplication).subscribe({
  //         next: (menus) => {
  //           menus.forEach(menu => {
  //             menu.checked = this.assignedMenus.includes(menu.idMenu);
  //           });

  //           this.availableMenus.set(menus);
  //         },
  //         error: () => {
  //           this.messageService.add({
  //             key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los menús.'
  //           });
  //         }
  //       });
  //     },
  //     error: () => {
  //       this.messageService.add({
  //         key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron obtener los menús asignados.'
  //       });
  //     }
  //   });
  // }

  fetchMenusForApplication(idApplication: number): void {
    this.menuRoleService.findMenusByRoleAndApplication(this.idRole, idApplication).subscribe({
      next: (assigned) => {
        this.assignedMenus = assigned.map(m => m.idMenu);

        this.menusService.getMenusAndSubMenusByApplication(idApplication).subscribe({
          next: (menus) => {
            // 🔑 aplano la estructura
            const flatMenus = this.flattenMenus(menus);

            flatMenus.forEach(menu => {
              menu.checked = this.assignedMenus.includes(menu.idMenu);
            });

            this.availableMenus.set(flatMenus);
          },
          error: () => {
            this.messageService.add({
              key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los menús.'
            });
          }
        });
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron obtener los menús asignados.'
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
    if (!menu.idPadre) {

      const allMenus = this.availableMenus();
      allMenus.forEach(child => {
        if (child.idPadre === menu.idMenu) {
          child.checked = menu.checked;
        }
      });
    } else {
      const allMenus = this.availableMenus();
      const parent = allMenus.find(m => m.idMenu === menu.idPadre);
      const siblings = allMenus.filter(m => m.idPadre === menu.idPadre);
      if (parent) {
        parent.checked = siblings.some(s => s.checked);
      }
    }
  }
  isMenuDisabled(menu: MenuDTO): boolean {
    if (!menu.idPadre) return false;

    const parent = this.availableMenus().find(m => m.idMenu === menu.idPadre);
    return !(parent?.checked);
  }




}
