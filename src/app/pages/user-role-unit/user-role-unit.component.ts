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
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { UserRoleUnitDTO } from '../../declarations/interfaces/DTOs/userRoleUnit.dto';
import { forkJoin } from 'rxjs';
import { UserWithAssignments } from '../../declarations/interfaces/DTOs/UserWithAssignments';
import { TagModule } from 'primeng/tag';
import { CheckboxModule } from 'primeng/checkbox';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';
import { UnitService } from '../../services/unit/unit.service';
import { UnitDTO } from '../../declarations/interfaces/DTOs/unit.dto';
import { RoleService } from '../../services/role/role.service';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { UnitAssignDTO } from '../../declarations/interfaces/DTOs/unitAssign.dto';
import { LoadingFrogComponent } from "../../components/loading-frog/loading-frog/loading-frog.component";
import * as XLSX from 'xlsx';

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
    CheckboxModule,
    InputTextModule,
    InputIconModule,
    IconFieldModule,
    LoadingFrogComponent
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
  selectedRoles: RoleDTO[] = [];
  unitsByRole: UnitAssignDTO[] = [];
  showConfirmationDialog: boolean = false;
  showSuccessDialog: boolean = false;
  users: UserWithAssignments[] = [];
  selectedUser?: UserWithAssignments;
  @Output() dataEmitter = new EventEmitter<boolean>();
  allUnits: UnitDTO[] = [];
  roleUnitsMap?: { [roleId: number]: number[] };

  loadingInfo: boolean = false;

  constructor(
    private applicationService: ApplicationService,
    private userRoleUnitService: UserRoleUnitService,
    private messageService: MessageService,
    private usersService: UsersService,
    private menuRoleService: MenuRoleService,
    private unitService: UnitService,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    if (this.idApplication != null) {
      this.loadApplicationInfo(this.idApplication);
    }
    this.fetchRoles();
    this.loadAllUnits();
  }


  onUserSelect(user: UserWithAssignments): void {
    this.selectedUser = user;

    if (this.selectedRole) {
      const assigned = user.roleUnitsMap?.[this.selectedRole.idRole!] ?? [];
      if (assigned.length > 0) {
        user.unidadesSeleccionadas = [...assigned];
      } else {
        user.unidadesSeleccionadas = [];
      }
    }
  }


  fechAllRolesByApplication(): void {
    this.menuRoleService.findRolesByApplication(this.idApplication!).subscribe({
      next: (roles) => this.rolesDisponibles = roles,
      error: () => this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron obtener todos los roles.'
      })
    });
  }

  loadAllUnits(): void {
    this.unitService.getAllUnits().subscribe({
      next: (units) => {
        this.allUnits = units;
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron obtener las unidades.'
        });
      }
    });
  }


  onRolesSelected(): void {
    this.unitsByRole = [];
    if (!this.idApplication || this.selectedRoles.length === 0) return;

    const calls = this.selectedRoles.map(role =>
      this.userRoleUnitService.getUnitsByApplicationAndRole(this.idApplication!, role.idRole!)
    );
    forkJoin(calls).subscribe(results => {
      this.unitsByRole = results.flat();
    });
  }

  onEmailInput(event: Event) {
    const target = event.target as HTMLInputElement | null;
    if (target) {
      this.email = target.value.toLowerCase();
    }
  }

  fetchAssignmentsByEmail(): void {
    let trimmedEmail = this.email.trim();

    if (!trimmedEmail) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Correo requerido',
        detail: 'Por favor, ingresa un correo electrónico o username válido'
      });
      return;
    }

    if (!trimmedEmail.includes('@')) {
      trimmedEmail = `${trimmedEmail}@ucuenca.edu.ec`;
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

    this.loadingInfo = true;

    this.usersService.getUserByEmail(trimmedEmail).subscribe({
      next: (user: UserDTO) => {
        const extendedUser: UserWithAssignments = {
          ...user,
          unidadesAsignadas: [],
          asignado: false,
          unidadesSeleccionadas: [],
          roleUnitsMap: {}
        };

        if (!this.selectedRole) {
          // this.users.push(extendedUser);
          this.users = [...this.users, extendedUser];
          this.loadingInfo = false;
          this.messageService.add({
            key: 'layout-toast',
            severity: 'success',
            summary: 'Usuario encontrado',
            detail: `Información cargada para ${user.displayName}`
          });
          this.email = '';
          return;
        }

        this.userRoleUnitService
          .getUnitsByAppEmailAndRole(this.idApplication!, user.email, this.selectedRole!.idRole!)
          .subscribe({
            next: (units) => {
              const assignedIds = units.map(u => u.idUnit);

              extendedUser.unidadesAsignadas = assignedIds;
              extendedUser.unidadesSeleccionadas = assignedIds.length > 0 ? [...assignedIds] : [];
              extendedUser.roleUnitsMap ??= {};
              extendedUser.roleUnitsMap[this.selectedRole!.idRole!] = assignedIds;
              extendedUser.asignado = assignedIds.length > 0;

              this.users.push(extendedUser);
              this.loadingInfo = false;
              this.messageService.add({
                key: 'layout-toast',
                severity: 'success',
                summary: 'Usuario encontrado',
                detail: `Información cargada para ${user.displayName}`
              });
              this.email = '';
            },
            error: () => {
              this.loadingInfo = false;
              this.messageService.add({
                key: 'layout-toast',
                severity: 'error',
                summary: 'Error',
                detail: 'No se pudieron obtener las unidades del usuario.'
              });
            }
          });
      },
      error: () => {
        this.loadingInfo = false;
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

    this.roleService.getRolesWithUnitsByApplication(this.idApplication).subscribe({
      next: (roles) => {
        this.rolesDisponibles = roles;

        this.selectedRole = null;
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron obtener los roles con unidades.'
        });
      }
    });
  }

  onSelectRole(role: RoleDTO): void {
    this.selectedRole = role;

    this.users.forEach(user => {
      this.userRoleUnitService
        .getUnitsByAppEmailAndRole(this.idApplication!, user.email, role.idRole!)
        .subscribe(units => {
          const assignedIds = units.map(u => u.idUnit);

          user.roleUnitsMap ??= {};

          if (assignedIds.length > 0) {
            user.roleUnitsMap[role.idRole!] = assignedIds;
            user.unidadesAsignadas = [...assignedIds];
            user.unidadesSeleccionadas = [...assignedIds];
          } else {
            user.roleUnitsMap[role.idRole!] = [];
            user.unidadesAsignadas = [];
            user.unidadesSeleccionadas = [0];
          }

          user.asignado = user.unidadesSeleccionadas.length > 0;
        });
    });
  }

  userHasRole(role: RoleDTO): boolean {
    if (!this.selectedUser || !this.selectedUser.roleUnitsMap) return false;
    const assignedUnits = this.selectedUser.roleUnitsMap[role.idRole] || [];
    return assignedUnits.length > 0;
  }

  handleGlobalFilter(event: Event, dt: any) {
    const input = event.target as HTMLInputElement;
    dt.filterGlobal(input.value, 'contains');
  }

  removeOnlyUnit(assignment: UserRoleUnitDTO, refresh: boolean = true): void {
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
        if (refresh) {
          this.fetchAssignmentsByEmail();
        }
      },
    });
  }

  saveChanges(): void {
    if (!this.selectedRole) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Rol requerido',
        detail: 'Debes seleccionar un rol antes de guardar.'
      });
      return;
    }

    const assignmentsToCreate: UserRoleUnitDTO[] = [];
    const assignmentsToRemove: UserRoleUnitDTO[] = [];

    const selectedUsers = this.selectedUser ? [this.selectedUser] : [];

    if (selectedUsers.length === 0) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Sin usuarios',
        detail: 'Debes tener al menos un usuario cargado en la tabla.'
      });
      return;
    }

    selectedUsers.forEach(user => {
      let nuevas = user.unidadesSeleccionadas ?? [];
      const antiguas = user.unidadesAsignadas ?? [];


      // if (nuevas.length === 0) {
      //   nuevas = [0];
      // }

      nuevas.forEach(unitId => {
        if (!antiguas.includes(unitId)) {
          assignmentsToCreate.push({
            email: user.email,
            idApplication: this.idApplication!,
            idRole: this.selectedRole!.idRole!,
            idUnit: unitId,
            tipoAplicacion: 'WEB'
          });
        }
      });

      antiguas.forEach(unitId => {
        if (!nuevas.includes(unitId)) {
          assignmentsToRemove.push({
            email: user.email,
            idApplication: this.idApplication!,
            idRole: this.selectedRole!.idRole!,
            idUnit: unitId,
            tipoAplicacion: 'WEB'
          });
        }
      });
    });
    if (assignmentsToCreate.length === 0 && assignmentsToRemove.length === 0) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'info',
        summary: 'Sin cambios',
        detail: 'No se detectaron cambios en las asignaciones.'
      });
      return;
    }
    if (assignmentsToCreate.length > 0 || assignmentsToRemove.length > 0) {
      this.loadingInfo = true;
    }

    if (assignmentsToCreate.length > 0) {
      this.userRoleUnitService.bulkCreateNoValidation(assignmentsToCreate).subscribe({
        next: () => {
          selectedUsers.forEach(user => {
            const nuevasIds = assignmentsToCreate
              .filter(a => a.email === user.email)
              .map(a => a.idUnit);

            user.unidadesAsignadas = [...new Set([...user.unidadesAsignadas, ...nuevasIds])];
            user.unidadesSeleccionadas = [...new Set([...(user.unidadesSeleccionadas ?? []), ...nuevasIds])];

            if (!user.roleUnitsMap) user.roleUnitsMap = {};
            if (!user.roleUnitsMap[this.selectedRole!.idRole!]) {
              user.roleUnitsMap[this.selectedRole!.idRole!] = [];
            }
            user.roleUnitsMap[this.selectedRole!.idRole!] = [
              ...new Set([...user.roleUnitsMap[this.selectedRole!.idRole!], ...nuevasIds])
            ];
          });

          this.messageService.add({
            key: 'layout-toast',
            severity: 'success',
            summary: 'Éxito',
            detail: 'Cambios guardados exitosamente.'
          });
          this.loadingInfo = false;
        },
        error: () => {
          this.messageService.add({
            key: 'layout-toast',
            severity: 'error',
            summary: 'Error',
            detail: 'Error al guardar asignaciones.'
          });
          this.loadingInfo = false;
        }
      });
    }

    if (assignmentsToRemove.length > 0) {
      assignmentsToRemove.forEach(assignment => {
        this.removeOnlyUnit(assignment, false);
      });

      selectedUsers.forEach(user => {
        const eliminadas = assignmentsToRemove
          .filter(a => a.email === user.email)
          .map(a => a.idUnit);

        user.unidadesAsignadas = user.unidadesAsignadas.filter(u => !eliminadas.includes(u));
        user.unidadesSeleccionadas = (user.unidadesSeleccionadas ?? []).filter(u => !eliminadas.includes(u));

        if (user.roleUnitsMap?.[this.selectedRole!.idRole!]) {
          user.roleUnitsMap[this.selectedRole!.idRole!] =
            user.roleUnitsMap[this.selectedRole!.idRole!].filter(u => !eliminadas.includes(u));
        }
      });

      this.messageService.add({
        key: 'layout-toast',
        severity: 'success',
        summary: 'Éxito',
        detail: 'Asignaciones eliminadas exitosamente.'
      });
      this.loadingInfo = false;
    }

    if (assignmentsToCreate.length === 0 && assignmentsToRemove.length === 0) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Sin cambios',
        detail: 'Debes seleccionar o deseleccionar al menos una unidad para guardar.'
      });
    }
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


  handleFileUpload(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    const extension = file.name.split('.').pop()?.toLowerCase();

    reader.onload = (e: any) => {
      let workbook: XLSX.WorkBook;

      if (extension === 'csv') {
        const text = e.target.result as string;
        workbook = XLSX.read(text, { type: 'string' });
      } else {
        const data = new Uint8Array(e.target.result);
        workbook = XLSX.read(data, { type: 'array' });
      }

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

      const possibleKeys = ['email', 'correo', 'correo electrónico', 'mail', 'email_institucional'];
      const rawEmails: string[] = [];

      jsonData.forEach(row => {
        const foundKey = Object.keys(row).find(k =>
          possibleKeys.includes(k.trim().toLowerCase())
        );
        if (foundKey && row[foundKey]) {
          rawEmails.push(row[foundKey].toString().toLowerCase());
        }
      });

      const uniqueEmails = [...new Set(rawEmails)].filter(email =>
        !this.users.some(u => u.email.toLowerCase() === email)
      );

      if (uniqueEmails.length === 0) {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'warn',
          summary: 'Sin nuevos correos',
          detail: 'No se encontraron correos nuevos en el archivo.'
        });
        return;
      }

      uniqueEmails.forEach(email => {

        const row = jsonData.find(r =>
          Object.values(r).some(v => v?.toString().toLowerCase() === email)
        );

        let displayName = '';

        if (row) {
          const nombre = row['nombre'] || row['nombres'] || '';
          const apellido = row['apellido'] || row['apellidos'] || '';

          if (nombre || apellido) {
            displayName = `${nombre} ${apellido}`.trim();
          }
        }
        const baseAssignments = this.selectedRole ? [0] : [];
        // this.users.push({
        //   email,
        //   displayName,
        //   recoveryEmail: '',
        //   telephoneNumber: '',
        //   enabled: true,
        //   bannerId: '',
        //   asignado: this.selectedRole !== null,
        //   unidadesAsignadas: baseAssignments,
        //   unidadesSeleccionadas: [...baseAssignments],
        //   roleUnitsMap: this.selectedRole
        //     ? { [this.selectedRole.idRole!]: [...baseAssignments] }
        //     : {}
        // });
        this.users = [
          ...this.users,
          {
            email,
            displayName,
            recoveryEmail: '',
            telephoneNumber: '',
            enabled: true,
            bannerId: '',
            asignado: this.selectedRole !== null,
            unidadesAsignadas: baseAssignments,
            unidadesSeleccionadas: [...baseAssignments],
            roleUnitsMap: this.selectedRole
              ? { [this.selectedRole.idRole!]: [...baseAssignments] }
              : {}
          }
        ];
      });

      this.messageService.add({
        key: 'layout-toast',
        severity: 'success',
        summary: 'Usuarios cargados',
        detail: `${uniqueEmails.length} usuarios agregados a la lista.`
      });
    };

    if (extension === 'csv') {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  }


  removeUser(index: number): void {
    this.users.splice(index, 1);
    if (this.selectedUser && this.selectedUser === this.users[index]) {
      this.selectedUser = undefined;
    }
  }

}