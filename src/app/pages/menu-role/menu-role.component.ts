import { Component, signal } from '@angular/core';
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
import { ConfirmationService, MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { Router } from '@angular/router';
import { FieldsetModule } from 'primeng/fieldset';
import { RoleService } from '../../services/role/role.service';
import { RoleFormComponent } from '../../components/role-form/role-form.component';
import { ApplicationsMenusComponent } from '../../components/applications-menus/applications-menus.component';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';


@Component({
  selector: 'app-menu-role',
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
    FieldsetModule,
    RoleFormComponent,
    ApplicationsMenusComponent,
    ConfirmDialogModule
  ],
  providers: [ConfirmationService],
  templateUrl: './menu-role.component.html',
  styleUrl: './menu-role.component.scss'
})
export class MenuRoleComponent {
  roles = signal<RoleDTO[]>([]);
  selectedRole = signal<RoleDTO | null>(null);
  visible = false;
  roleEdit = signal<RoleDTO>(this.initRole());
  showAddMenuRole = false;

  constructor(
    private roleService: RoleService,
    private menuRoleService: MenuRoleService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,

    private router: Router) { }

  ngOnInit() {
    this.loadRoles();
  }

  onDialogConfirm(roleInfo: RoleDTO): void {
    this.visible = false;

    if (!roleInfo.idRole || roleInfo.idRole === 0) {
      this.createRole(roleInfo);
    } else {
      this.updateRole(roleInfo);
    }
  }

  createRole(role: RoleDTO): void {
    console.log('Role a crear:', role);
    this.roleService.createRole(role).subscribe({
      next: (response) => {
        console.log('Aplicación creada:', response);
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Rol creado correctamente.' });
        this.loadRoles();
      },
      error: (error) => {
        console.error('Error al crear el Rol:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo crear el Rol.' });
      }
    });
  }

  updateRole(role: RoleDTO): void {
    this.roleService.updateRole(role.idRole, role).subscribe({
      next: (response) => {
        console.log('Rol actualizado:', response);
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Rol actualizado correctamente.' });
        this.loadRoles();
      },
      error: (error) => {
        console.error('Error al actualizar el Rol:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el Rol.' });
      }
    });
  }


  loadRoles() {
    this.roleService.getAllRoles().subscribe({
      next: (roles) => {
        this.roles.set([...roles]);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar los roles' });
      }
    });
  }

  onNewRole() {
    this.selectedRole.set(this.initRole());
    this.visible = true;
    this.roleEdit.set(this.initRole());
  }

  initRole(): RoleDTO {
    return {
      idRole: 0,
      nombre: '',
      descripcion: ''
    };
  }

  showRoleEdit(role: RoleDTO): void {
    this.confirmationService.confirm({
      message: `¿Deseas editar este Rol "${role.nombre}"?`,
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


  deleteRole(idRole: number) {
    this.roleService.deleteRole(idRole).subscribe({
      next: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Rol eliminado correctamente' });
        this.loadRoles();
      },
      error: (error) => {
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'Error al eliminar el rol' });
      }
    });
  }


  goBackToApplications(): void {
    this.router.navigate(['/application']);
    this.messageService.add({
      key: 'layout-toast',
      severity: 'info',
      summary: 'Información',
      detail: 'Volviendo a la lista de aplicaciones.'
    });
  }

  receiveDataUnit(data: any): void {
    this.showAddMenuRole = false;
  }


  onViewMenus(): void {
    const role = this.selectedRole();
    if (!role || !role.idRole) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'Debe seleccionar un rol válido.'
      });
      return;
    }

    this.showAddMenuRole = true;
    this.visible = false;
  }



  onViewRoles() {
    this.router.navigate(['/role']);
    this.messageService.add({ key: 'layout-toast', severity: 'info', summary: 'Información', detail: 'Volviendo a la lista de roles.' });
  }

  confirmDelete(role: RoleDTO): void {
  this.menuRoleService.findMenusByIdRole(role.idRole).subscribe({
    next: (menus) => {
      if (menus && menus.length > 0) {

        this.confirmationService.confirm({
          message: `El rol "${role.nombre}" tiene menús asociados. ¿Deseas eliminarlo?`,
          header: 'Rol en uso',
          icon: 'pi pi-exclamation-triangle',
          acceptLabel: 'Sí',
          rejectLabel: 'No',
          accept: () => {
            this.deleteRole(role.idRole);
          },
          reject: () => {
            this.messageService.add({
              severity: 'info',
              summary: 'Información',
              detail: 'Eliminación cancelada'
            });
          }
        });
      } else {

        this.confirmationService.confirm({
          message: '¿Estás seguro de que deseas eliminar este rol?',
          header: 'Confirmación',
          icon: 'pi pi-exclamation-triangle',
          acceptLabel: 'Sí',
          rejectLabel: 'No',
          accept: () => {
            this.deleteRole(role.idRole);
          }
        });
      }
    },
    error: () => {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudo verificar si el rol tiene menús asociados.'
      });
    }
  });
}



  get tituloFormulario(): string {
    if (this.roleEdit() && this.roleEdit().idRole && this.roleEdit().idRole !== 0) {
      return 'Edición de Rol';
    } else {
      return 'Creación de Rol';
    }
  }
}