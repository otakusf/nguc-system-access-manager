import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { PanelModule } from 'primeng/panel';
import { ApplicationService } from '../../services/application/application.service';
import { MessageService } from 'primeng/api';
import { FieldsetModule } from 'primeng/fieldset';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { UserDTO } from '../../declarations/interfaces/DTOs/user.dto';
import { UsersService } from '../../services/users/users.service';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { UserRoleUnitService } from '../../services/user-role-unit/user-role-unit.service';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';
import { UnitAssignDTO } from '../../declarations/interfaces/DTOs/unit.assign.dto';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { UserRoleUnitDTO } from '../../declarations/interfaces/DTOs/userRoleUnit.dto';
import { catchError, forkJoin, map, of } from 'rxjs';
import { UserWithAssignments } from '../../declarations/interfaces/DTOs/UserWithAssignments';
import { TagModule } from 'primeng/tag';
import { CheckboxModule } from 'primeng/checkbox';
@Component({
  selector: 'user-role-unit',
  standalone: true,
  imports: [
    PanelModule,
    FieldsetModule,
    ButtonModule,
    TableModule,
    FormsModule,
    InputTextModule,
    CommonModule,
    DialogModule,
    ToastModule,
    TagModule,
    CheckboxModule
  ],
  templateUrl: './user-role-unit.component.html',
  styleUrl: './user-role-unit.component.scss'
})
export class UserRoleUnitComponent {
  @Input() idApplication?: number;
  applicationInfo?: ApplicationDTO;
  rolesDisponibles: RoleDTO[] = [];
  email: string = '';
  userFound = false;
  selectedRole: RoleDTO | null = null;
  unitsByRole: UnitAssignDTO[] = [];
  showConfirmationDialog: boolean = false;
  showSuccessDialog: boolean = false;
  users: UserWithAssignments[] = [];
  selectedUser?: UserWithAssignments;
  @Output() dataEmitter = new EventEmitter<boolean>();

  constructor(
    private applicationService: ApplicationService,
    private userRoleUnitService: UserRoleUnitService,
    private messageService: MessageService,
    private usersService: UsersService,
  ) { }

  ngOnInit(): void {
    if (this.idApplication != null) {
      this.loadApplicationInfo(this.idApplication);
    }
    this.fetchRoles();
  }

  onUserSelect(user: UserWithAssignments): void {
    this.selectedUser = user;
  }

  fetchAssignmentsByEmail(): void {
    const trimmedEmail = this.email.trim();

    if (!trimmedEmail) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Correo requerido',
        detail: 'Por favor, ingresa un correo electrónico o username válido'
      });
      return;
    }

    if (this.users.some(u => u.email.toLowerCase() === trimmedEmail.toLowerCase())) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'info',
        summary: 'Usuario ya agregado',
        detail: 'Este usuario ya está en la lista.'
      });
      return;
    }

    this.usersService.getUserByEmail(trimmedEmail).subscribe({
      next: (user: UserDTO) => {
        const extendedUser: UserWithAssignments = {
          ...user,
          unidadesAsignadas: [],
          asignado: false
        };

        if (!this.selectedRole || this.unitsByRole.length === 0) {
          this.messageService.add({
            key: 'layout-toast',
            severity: 'warn',
            summary: 'Faltan datos',
            detail: 'Debes seleccionar un rol con unidades para validar asignaciones.'
          });
          return;
        }

        const checks = this.unitsByRole.map(unit =>
          this.userRoleUnitService
            .findByAppEmailRoleUnit(this.idApplication!, user.email, this.selectedRole!.idRole!, unit.idUnit)
            .pipe(
              map(resp => ({ unitId: unit.idUnit, assigned: !!resp?.idUserRoleUnit })),
              catchError(err => {
                if (err.status === 404) {
                  console.warn(`Usuario sin asignación para la unidad ${unit.idUnit}`);
                  return of({ unitId: unit.idUnit, assigned: false });
                }

                console.error(`Error inesperado en unidad ${unit.idUnit}:`, err);
                return of({ unitId: unit.idUnit, assigned: false });
              })
            )
        );

        forkJoin(checks).subscribe(results => {
          extendedUser.unidadesAsignadas = results
            .filter(r => r.assigned)
            .map(r => r.unitId);

          extendedUser.asignado = extendedUser.unidadesAsignadas.length > 0;

          this.users.push(extendedUser);

          this.messageService.add({
            key: 'layout-toast',
            severity: 'success',
            summary: 'Usuario encontrado',
            detail: `Información cargada para ${user.displayName}`
          });

          this.email = '';
        });
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'No encontrado',
          detail: 'No se pudo encontrar el usuario con el correo ingresado.'
        });
      }
    });
  }



  loadApplicationInfo(id: number): void {
    this.applicationService.getApplicationById(id).subscribe({
      next: (app) => this.applicationInfo = app,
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

  fetchRoles(): void {
    if (!this.idApplication) return;

    this.userRoleUnitService.findRolesByApp(this.idApplication).subscribe({
      next: (response) => {
        this.rolesDisponibles = response;
        if (response.length > 0) {
          this.onSelectRole(response[0]);
        }
      },
      error: (error) => {
        if (error.status !== 404) {
          this.messageService.add({
            key: 'layout-toast',
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron obtener los roles.'
          });
        }
      }
    });
  }

  onSelectRole(role: RoleDTO): void {
    this.selectedRole = role;
    this.unitsByRole = [];

    if (!this.idApplication || !role.idRole) return;

    this.userRoleUnitService.getUnitsByApplicationAndRole(this.idApplication, role.idRole).subscribe({
      next: (units) => {
        this.unitsByRole = units;

        this.users.forEach(user => {
          user.unidadesAsignadas = [];
          units.forEach(unit => {
            this.userRoleUnitService.findByAppEmailRoleUnit(
              this.idApplication!,
              user.email,
              role.idRole!,
              unit.idUnit
            ).subscribe({
              next: () => {
                user.unidadesAsignadas?.push(unit.idUnit);
                user.asignado = true;
              },
              error: () => {
                user.asignado = user.unidadesAsignadas!.length > 0;
              }
            });
          });
        });

      }
    });
  }

  
saveChanges(): void {
  if (!this.selectedRole || this.unitsByRole.length === 0) return;

  const assignmentsToCreate: UserRoleUnitDTO[] = [];

  const selectedUsers = this.users.filter(user => user.selected);

  if (selectedUsers.length === 0) {
    this.messageService.add({
      key: 'layout-toast',
      severity: 'warn',
      summary: 'Sin selección',
      detail: 'Debes seleccionar al menos un usuario.'
    });
    return;
  }

  selectedUsers.forEach(user => {
    this.unitsByRole.forEach(unit => {
      const yaAsignado = user.unidadesAsignadas?.includes(unit.idUnit);
      if (!yaAsignado) {
        assignmentsToCreate.push({
          email: user.email,
          idApplication: this.idApplication!,
          idRole: this.selectedRole!.idRole!,
          idUnit: unit.idUnit,
          tipoAplicacion: 'WEB'
        });
      }
    });
  });

  if (assignmentsToCreate.length === 0) {
    this.messageService.add({
      key: 'layout-toast',
      severity: 'info',
      summary: 'Sin cambios',
      detail: 'Los usuarios seleccionados ya tienen asignaciones existentes.'
    });
    return;
  }

  this.userRoleUnitService.bulkCreate(assignmentsToCreate).subscribe({
    next: () => {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'success',
        summary: 'Éxito',
        detail: 'Asignaciones creadas exitosamente.'
      });

      selectedUsers.forEach(user => user.selected = false);
    },
    error: () => {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Error',
        detail: 'Error al guardar asignaciones.'
      });
    }
  });
}



  goHome(): void {
    this.dataEmitter.emit(false);
  }

  confirmRoleAssignment(): void {
    if (!this.selectedRole || this.unitsByRole.length === 0) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Datos incompletos',
        detail: 'Por favor, selecciona un rol y asegúrate de que haya unidades asociadas.'
      });
      return;
    }

    this.messageService.add({
      key: 'layout-toast',
      severity: 'success',
      summary: 'Asignación confirmada',
      detail: `Rol ${this.selectedRole.nombre} asignado con éxito.`
    });
  }
}