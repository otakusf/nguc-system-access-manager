import { Component, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserRoleUnitService } from '../../services/user-role-unit/user-role-unit.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RoleService } from '../../services/role/role.service';
import { CommonModule } from '@angular/common';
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
import { DropdownModule } from 'primeng/dropdown';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { RoleFormComponent } from '../../components/role-form/role-form.component';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';
import { Router } from '@angular/router';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { MenusService } from '../../services/menus.service';
import { MenuRoleDTO } from '../../declarations/interfaces/DTOs/menuRole.dto';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';
import { UserRoleComponent } from '../../components/user-role/user-role.component';
import { ApplicationService } from '../../services/application/application.service';
import { PanelModule } from 'primeng/panel';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AssignRoleService } from '../../services/assignRole/assign-role.service';


@Component({
  selector: 'app-role',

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
    RoleFormComponent,
    DropdownModule,
    UserRoleComponent,
    PanelModule,
    ConfirmDialogModule
  ],

  providers: [ConfirmationService],
  templateUrl: './role.component.html',
  styleUrl: './role.component.scss'
})
export class RoleComponent {
  selectedRole: RoleDTO | null = null;
  roleEdit = signal<RoleDTO>(this.initRole());
  idApplication!: number;
  //role = signal<RoleDTO[]>([]);
  assignRole = signal<any[]>([]);
  visible = false;
  selectedApplication: ApplicationDTO | null = null;
  menusDisponibles = signal<MenuDTO[]>([]);
  selectedMenuId: number | null = null;
  showMenuDialog = false;
  showUserView = false;
  applicationInfo?: ApplicationDTO;


  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private menuService: MenusService,
    private roleService: RoleService,
    private menuRoleService: MenuRoleService,
    private applicationService: ApplicationService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private assignRoleService: AssignRoleService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.idApplication = +params['idApplication'];
      this.fetchRoles();
      this.loadApplicationInfo(this.idApplication);
    });
  }

  initRole(): RoleDTO {
    return {
      idRole: 0,
      nombre: '',
      descripcion: ''
    };
  }

  onDialogConfirm(roleInfo: RoleDTO): void {
    this.visible = false;

    if (!roleInfo.idRole || roleInfo.idRole === 0) {
      this.createAssignRole(roleInfo);
    } else {
      this.updateRole(roleInfo);
    }
  }

  onViewMenu(): void {
    if (!this.selectedRole) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Atención',
        detail: 'Seleccione el Rol para navegar a los menús'
      });
      return;
    }
    console.log('Navegando a Menús con ID:', this.selectedRole.idRole);
    this.router.navigate([`/role/${this.selectedRole.idRole}/assign-menu`], {
      queryParams: { idApplication: this.idApplication }
    });
  }

  onNewRole(): void {
    this.roleEdit.set(this.initRole());
    this.visible = true;
  }

  createAssignRole(role: RoleDTO): void {
    const dto: any = {
      tipo: 'ASSIGN',
      idApplication: this.idApplication,
      nombreRol: role.nombre,
      descripcionRol: role.descripcion
    };

    if (role.idRole && role.idRole !== 0) {
      dto.idRole = role.idRole;
    }

    this.assignRoleService.createAssignRole(dto).subscribe({
      next: (response) => {
        console.log('Asignación creada:', response);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Éxito',
          detail: 'Rol asignado correctamente.'
        });
        this.fetchRoles();
      },
      error: (error) => {
        console.error('Error al asignar el Rol:', error);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo asignar el Rol.'
        });
        console.log('Datos enviados para la asignación:', dto);
      }
    });
  }


  updateRole(role: RoleDTO): void {
    this.roleService.updateRole(role.idRole, role).subscribe({
      next: (response) => {
        console.log('Rol actualizado:', response);
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Rol actualizado correctamente.' });
        this.fetchRoles();
      },
      error: (error) => {
        console.error('Error al actualizar el Rol:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el Rol.' });
      }
    });
  }

  showRoleEdit(role: RoleDTO): void {
    this.confirmationService.confirm({
      message: `¿Está seguro que desea editar el rol "${role.nombre}"?`,
      header: 'Confirmación de Edición',
      icon: 'pi pi-pencil',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptButtonStyleClass: 'p-button-success p-button-text',
      rejectButtonStyleClass: 'p-button-danger p-button-text',
      accept: () => {
        const updatedRole: RoleDTO = {
          ...this.initRole(),
          ...role
        };
        this.roleEdit.set(updatedRole);
        this.visible = true;
      },
      reject: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'info',
          summary: 'Cancelado',
          detail: 'La edición fue cancelada'
        });
      }
    });
  }


  // deleteRole(id: number): void {
  //   this.roleService.deleteRole(id).subscribe({
  //     next: () => {
  //       console.log('Rol eliminado');
  //       this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Rol eliminado correctamente.' });
  //       this.fetchRoles();
  //     },
  //     error: (error) => {
  //       console.error('Error al eliminar el Rol:', error);
  //       this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo eliminar el Rol.' });
  //     }
  //   });
  // }


  deleteAssignRole(idAssignRole: number): void {
    this.assignRoleService.deleteAssignRole(idAssignRole).subscribe({
      next: () => {
        console.log('Asignación eliminada');
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Éxito',
          detail: 'Rol desasignado correctamente.'
        });
        this.fetchRoles();
      },
      error: (error) => {
        console.error('Error al eliminar la asignación:', error);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar la asignación.'
        });
      }
    });
  }


  confirmDelete(rol: any): void {
    this.confirmationService.confirm({
      message: '¿Está seguro de eliminar este rol?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      accept: () => {
        this.deleteAssignRole(rol.idAssignRole);
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelado',
          detail: 'La eliminación fue cancelada'
        });
      }
    });
  }

  fetchRoles(): void {
  this.assignRoleService.getListRolesByApplication(this.idApplication).subscribe({
    next: (response) => {
      console.log('Roles recibidos desde el backend:', response);
      if (!response || response.length === 0) {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'warn',
          summary: 'Advertencia',
          detail: 'Aún no existen roles asignados para esta aplicación.'
        });
        this.assignRole.set([]);
      } else {
        this.assignRole.set(response);
      }
    },
    error: (error) => {
      if (error.status === 404) {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'warn',
          summary: 'Advertencia',
          detail: 'Aún no existen roles asignados para esta aplicación.'
        });
        this.assignRole.set([]);
      } else {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron obtener los roles del servidor.'
        });
      }
    }
  });
}


  goBackToApplications(): void {
    this.router.navigate(['/application']);
  }

  fetchMenus(): void {
    this.menuService.getMenusAndSubMenusByApplication(this.idApplication).subscribe({
      next: (data) => {
        this.menusDisponibles.set(data);
      },
      error: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los menús' });
      }
    });
  }


  assignMenuToRole(): void {
    if (!this.selectedRole || !this.selectedMenuId) return;

    const dto: MenuRoleDTO = {
      idMenuRole: 0,
      idMenu: this.selectedMenuId,
      nombreMenu: this.menusDisponibles().find(menu => menu.idMenu === this.selectedMenuId)?.nombre || '',
      idRole: this.selectedRole.idRole,
      nombreRole: this.selectedRole.nombre,
      tipoAplicacion: 'WEB'
    };


    this.menuRoleService.createMenuRole(dto).subscribe({
      next: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Menú asignado al rol correctamente.' });
        this.showMenuDialog = false;
      },
      error: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo asignar el menú.' });
      }
    });
  }

  onViewUsers(): void {
    if (!this.selectedRole) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Atención',
        detail: 'Debe seleccionar un Rol para visualizar los usuarios asignados.'
      });
      return;
    }
    this.showUserView = true;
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

  receiveDataUnit(event: any) {
    this.showUserView = false;
  }

  get tituloFormulario(): string {
    if (this.roleEdit() && this.roleEdit().idRole && this.roleEdit().idRole !== 0) {
      return 'Edición de Rol';
    } else {
      return 'Creación de Rol';
    }
  }

}

