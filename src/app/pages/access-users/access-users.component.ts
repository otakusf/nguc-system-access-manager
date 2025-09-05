import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, signal } from '@angular/core';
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
import { FieldsetModule } from 'primeng/fieldset';
import { UserRoleUnitDTO } from '../../declarations/interfaces/DTOs/userRoleUnit.dto';
import { UserRoleUnitService } from '../../services/user-role-unit/user-role-unit.service';
import { UnitComponent } from '../unit/unit.component';
import { MessagesModule } from 'primeng/messages';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AssignSystemRoleComponent } from '../assign-system-role/assign-system-role.component';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';
import { MenusService } from '../../services/menus.service';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';
import { UnitDTO } from '../../declarations/interfaces/DTOs/unit.dto';
import { RolesUnitsComponent } from '../../components/roles-units/roles-units.component';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';


@Component({
  selector: 'app-access-users',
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
    UnitComponent,
    MessagesModule,
    AssignSystemRoleComponent,
    RolesUnitsComponent,
    TagModule,
    ConfirmDialogModule
  ],
  providers: [ConfirmationService],
  templateUrl: './access-users.component.html',
  styleUrl: './access-users.component.scss'
})


export class AccessUsersComponent {
  assignments = signal<UserRoleUnitDTO[]>([]);
  selectAssignment: UserRoleUnitDTO | null = null;
  visible = false;
  userFound = false;
  showAddSystem = false;
  showAddUnit = false;
  showUser = false;
  email: string = '';
  assignedMenusVisible = false;
  menusAssigned = signal<MenuDTO[]>([]);
  selectedAssignment: UserRoleUnitDTO | null = null;
  showAddRole = false;
  availableRoles = signal<RoleDTO[]>([]);
  selectedRoles: number[] = [];
  selectedUnits: number[] = [];
  currentAssignment: UserRoleUnitDTO | null = null;
  allUnits: UnitDTO[] = [];
  @Output() dataEmitter = new EventEmitter<boolean>();

  constructor(
    private userRoleUnitService: UserRoleUnitService,
    private messageService: MessageService,
    private menuRoleService: MenuRoleService,
    private menusService: MenusService,
    private confirmationService: ConfirmationService
  ) { }

  fetchAssignmentsByEmail() {
    const trimmedEmail = this.email.trim();

    if (!trimmedEmail) {
      this.messageService.clear();
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Correo requerido',
        detail: 'Por favor, ingresa un correo electrónico o nombre de Usuario valido.'
      });
      this.userFound = false;
      return;
    }

    this.userRoleUnitService.getAssignmentsByEmail(trimmedEmail).subscribe({
      next: (res) => {
        if (!res || res.length === 0) {
          this.assignments.set([]);
          this.userFound = false;
          this.messageService.add({
            key: 'layout-toast',
            severity: 'info',
            summary: 'Sin resultados',
            detail: `No se encontraron asignaciones para: ${trimmedEmail}`
          });
        } else {
          this.assignments.set(res);
          this.userFound = true;
          this.showUser = true;
        }
      },
      error: (err) => {
        console.error('Error al obtener asignaciones', err);
        this.userFound = false;
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo obtener las asignaciones del usuario'
        });
      }
    });
  }

  goHome(): void {
    this.showUser = false;
    this.userFound = false;
    this.email = '';
  }

  onNewSystem() {
    this.selectAssignment = null;
    this.visible = true;
    this.showAddSystem = true;
    this.showUser = false;

  }

  onAgregateRole(assignment: UserRoleUnitDTO) {
    console.log('Asignación recibida:', assignment);
    this.currentAssignment = assignment;
    this.showAddRole = true;
    this.showAddSystem = false;
    this.showUser = false;

  }

  removeOnlyRole(assignment: UserRoleUnitDTO): void {
    const { email, idApplication, idUnit, idRole } = assignment;

    if (!email || !idApplication || idRole == null || idUnit == null) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Datos incompletos',
        detail: 'Faltan datos para eliminar el rol.'
      });
      return;
    }

    this.userRoleUnitService.removeRoleAssignment(email, idApplication, idUnit, idRole).subscribe({
      next: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Rol eliminado',
          detail: 'Se eliminó el rol correctamente.'
        });
        this.fetchAssignmentsByEmail();
      },
      error: (error) => {
        console.error('Error al eliminar rol:', error);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar el rol.'
        });
      }
    });
  }



  removeOnlyUnit(assignment: UserRoleUnitDTO): void {
    const { email, idApplication, idUnit } = assignment;

    if (!email || !idApplication || idUnit === undefined) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Datos incompletos',
        detail: 'Faltan datos para eliminar la unidad.'
      });
      return;
    }

    this.userRoleUnitService.removeRoleAssignment(email, idApplication, idUnit).subscribe({
      next: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Unidad eliminada',
          detail: 'Se eliminó la unidad correctamente.'
        });
        this.fetchAssignmentsByEmail();
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar la unidad.'
        });
      }
    });
  }



  onNewUnit() {
    this.selectAssignment = null;
    this.visible = true;
    this.showUser = false;
    this.showAddUnit = true;
  }

  receiveDataUnit(event: any) {
    this.showAddUnit = false;
    this.showAddSystem = false;
    this.showUser = true;
    this.showAddRole = false;
    this.userFound = true;
  }

  private flattenMenus(menus: any[]): any[] {
    let result: any[] = [];
    menus.forEach(menu => {
      result.push(menu);
      if (menu.subMenus && menu.subMenus.length > 0) {
        result = result.concat(this.flattenMenus(menu.subMenus));
      }
    });
    return result;
  }


  onViewMenus(assignment: UserRoleUnitDTO) {
    this.selectedAssignment = assignment;
    this.assignedMenusVisible = true;

    const { idRole, idApplication } = assignment;

    this.menuRoleService.findMenusByRoleAndApplication(idRole, idApplication).subscribe({
      next: (assignedMenus) => {
        const assignedMenuIds = assignedMenus.map(m => m.idMenu);

        this.menusService.getMenusAndSubMenusByApplication(idApplication).subscribe({
          next: (allMenus) => {
            const flatMenus = this.flattenMenus(allMenus);
            const filteredMenus = flatMenus.filter(m => assignedMenuIds.includes(m.idMenu));
            this.menusAssigned.set(filteredMenus);
          },
          error: () => {
            this.messageService.add({
              key: 'layout-toast',
              severity: 'error',
              summary: 'Error',
              detail: 'No se pudieron cargar todos los menús.'
            });
          }
        });
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron obtener los menús asignados.'
        });
        this.assignedMenusVisible = false;
      }
    });
  }

  get userEmailSelected(): string {
    return this.assignments().length > 0 ? this.assignments()[0].email : '';
  }

  confirmDeleteRole(assignment: UserRoleUnitDTO): void {
    this.confirmationService.confirm({
      message: '¿Estás seguro de que deseas eliminar esta asignación?',
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      accept: () => {
        this.removeOnlyRole(assignment);
      },
      reject: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'info',
          summary: 'Eliminación cancelada',
          detail: 'No se eliminó el rol.'
        });
      }
    });
  }

  confirmDeleteUnit(assignment: UserRoleUnitDTO): void {
    this.confirmationService.confirm({
      message: '¿Estás seguro de que deseas eliminar esta asignación?',
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      accept: () => {
        this.removeOnlyUnit(assignment);
      },
      reject: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'info',
          summary: 'Eliminación cancelada',
          detail: 'No se eliminó la unidad.'
        });
      }
    });
  }
}

