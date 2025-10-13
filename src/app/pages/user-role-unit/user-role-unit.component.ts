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
import { forkJoin, Observable } from 'rxjs';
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
import { NotificationService } from '../../services/notification/notification.service';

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
  selectedUsers: UserWithAssignments[] = [];



  @Output() dataEmitter = new EventEmitter<boolean>();
  allUnits: UnitDTO[] = [];
  roleUnitsMap?: { [roleId: number]: number[] };

  loadingInfo: boolean = false;

  constructor(
    private applicationService: ApplicationService,
    private userRoleUnitService: UserRoleUnitService,
    private usersService: UsersService,
    private menuRoleService: MenuRoleService,
    private unitService: UnitService,
    private roleService: RoleService,
    private notificationService: NotificationService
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

      user.unidadesSeleccionadas = [...assigned];
      user.unidadesAsignadas = [...assigned];
    }
  }


  fechAllRolesByApplication(): void {
    this.menuRoleService.findRolesByApplication(this.idApplication!).subscribe({
      next: (roles) => this.rolesDisponibles = roles,
      error: () => this.notificationService.error('Error', 'No se pudieron obtener todos los roles.')
    });
  }

  loadAllUnits(): void {
    this.unitService.getAllUnits().subscribe({
      next: (units) => {
        this.allUnits = units;
      },
      error: () => {
        this.notificationService.error('Error', 'No se pudieron obtener las unidades.');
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
      this.notificationService.warn('Email requerido', 'Por favor, ingresa un correo electrónico.');
      return;
    }

    if (!trimmedEmail.includes('@')) {
      trimmedEmail = `${trimmedEmail}@ucuenca.edu.ec`;
    }

    if (this.users.some(u => u.email.toLowerCase() === trimmedEmail.toLowerCase())) {
      this.notificationService.info('Usuario ya agregado', 'Este usuario ya está en la lista.');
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

          this.users = [...this.users, extendedUser];
          this.loadingInfo = false;
          this.notificationService.success('Usuario encontrado', `Información cargada para ${user.displayName}`);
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
              this.notificationService.success('Usuario encontrado', `Información cargada para ${user.displayName}`);
              this.email = '';
            },
            error: () => {
              this.loadingInfo = false;
              this.notificationService.error('Error', 'No se pudieron obtener las unidades asignadas al usuario.');
            }
          });
      },
      error: () => {
        this.loadingInfo = false;
        this.notificationService.error('Usuario no encontrado', 'No se encontró un usuario con ese correo.');
      }
    });
  }

  loadApplicationInfo(id: number): void {
    this.applicationService.getApplicationById(id).subscribe({
      next: (app) => this.applicationInfo = app,
      error: () => {
        this.notificationService.error('Error', 'No se pudo cargar la información de la aplicación.');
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
        this.notificationService.error('Error', 'No se pudieron obtener los roles.');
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

            if (!user.unidadesAsignadas || user.unidadesAsignadas.length === 0) {
              user.unidadesAsignadas = [...assignedIds];
            }

            if (!user.unidadesSeleccionadas || user.unidadesSeleccionadas.length === 0) {
              user.unidadesSeleccionadas = [...assignedIds];
            }
          } else {
            user.roleUnitsMap[role.idRole!] = [];

            if (!user.unidadesSeleccionadas) {
              user.unidadesSeleccionadas = [];
            }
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
      this.notificationService.error('Error', 'Faltan datos para eliminar la unidad.');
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
      return this.notificationService.warn('Rol requerido', 'Debes seleccionar un rol antes de guardar.');
    }

    if (!this.selectedUsers || this.selectedUsers.length === 0) {
      return this.notificationService.warn('Sin usuarios', 'Debes seleccionar al menos un usuario en la tabla.');
    }

    const unidadesAplicar = this.selectedUser?.unidadesSeleccionadas ?? [];

    if (unidadesAplicar.length === 0) {
      return this.notificationService.warn(
        'Sin unidades',
        'Debes seleccionar al menos una unidad para asignar.'
      );
    }

    this.selectedUsers.forEach(user => {
      user.unidadesSeleccionadas = [...unidadesAplicar];
    });

    const { toCreate, toRemove } = this.buildAssignments(this.selectedUsers);

    if (toCreate.length === 0 && toRemove.length === 0) {
      return this.notificationService.info('Sin cambios', 'No se detectaron cambios en las asignaciones.');
    }

    this.loadingInfo = true;

    const observables: Observable<any>[] = [];

    if (toCreate.length > 0) {
      observables.push(this.userRoleUnitService.bulkCreateNoValidation(toCreate));
    }

    if (toRemove.length > 0) {
      toRemove.forEach(assignment => {
        observables.push(
          this.userRoleUnitService.removeRoleAssignment(
            assignment.email,
            assignment.idApplication,
            assignment.idUnit
          )
        );
      });
    }

    forkJoin(observables).subscribe({
      next: () => {

        this.selectedUsers.forEach(user => {
          user.roleUnitsMap ??= {};
          user.roleUnitsMap[this.selectedRole!.idRole!] = [...unidadesAplicar];
          user.unidadesAsignadas = [...unidadesAplicar];
        });

        const mensaje = this.selectedUsers.length === 1
          ? 'Cambios guardados exitosamente.'
          : `Cambios guardados para ${this.selectedUsers.length} usuarios.`;

        this.notificationService.success('Éxito', mensaje);
        this.loadingInfo = false;
        this.selectedUsers = [];
        this.selectedUser = undefined;
      },
      error: () => {
        this.notificationService.error('Error', 'Error al guardar las asignaciones.');
        this.loadingInfo = false;
      }
    });
  }


  goHome(): void {
    this.dataEmitter.emit(false);
  }

  confirmRoleAssignment(): void {
    if (!this.selectedRole || this.unitsByRole.length === 0) {
      this.notificationService.warn('Rol y unidades requeridos', 'Por favor, selecciona un rol y asegúrate de que haya unidades asociadas.');
      return;
    }
    this.notificationService.success('Asignación confirmada', `Rol ${this.selectedRole.nombre} asignado con éxito.`);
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
        this.notificationService.warn('Sin nuevos correos', 'No se encontraron correos nuevos en el archivo.');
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

      this.notificationService.success('Archivo procesado', `Se agregaron ${uniqueEmails.length} usuarios.`);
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

  userHasRoleFor(user: UserWithAssignments, role: RoleDTO): boolean {
    if (!user.roleUnitsMap) return false;
    const assignedUnits = user.roleUnitsMap[role.idRole] || [];
    return assignedUnits.length > 0;
  }


  //Helpers


  private buildAssignments(users: UserWithAssignments[]) {
    const toCreate: UserRoleUnitDTO[] = [];
    const toRemove: UserRoleUnitDTO[] = [];

    users.forEach(user => {
      const nuevas = user.unidadesSeleccionadas ?? [];
      const antiguas = user.roleUnitsMap?.[this.selectedRole!.idRole!] ?? [];

      nuevas.forEach(unitId => {
        if (!antiguas.includes(unitId)) {
          toCreate.push(this.buildAssignment(user.email, unitId));
        }
      });

      antiguas.forEach(unitId => {
        if (!nuevas.includes(unitId)) {
          toRemove.push(this.buildAssignment(user.email, unitId));
        }
      });
    });

    return { toCreate, toRemove };
  }


  private buildAssignment(email: string, unitId: number): UserRoleUnitDTO {
    return {
      email,
      idApplication: this.idApplication!,
      idRole: this.selectedRole!.idRole!,
      idUnit: unitId,
      tipoAplicacion: 'WEB'
    };
  }

  private createAssignments(toCreate: UserRoleUnitDTO[], users: UserWithAssignments[]): void {
    this.userRoleUnitService.bulkCreateNoValidation(toCreate).subscribe({
      next: () => {
        users.forEach(user => {
          const nuevasIds = toCreate.filter(a => a.email === user.email).map(a => a.idUnit);

          user.unidadesAsignadas = [...new Set([...user.unidadesAsignadas, ...nuevasIds])];
          user.unidadesSeleccionadas = [...new Set([...(user.unidadesSeleccionadas ?? []), ...nuevasIds])];

          if (!user.roleUnitsMap) user.roleUnitsMap = {};
          user.roleUnitsMap[this.selectedRole!.idRole!] = [
            ...new Set([...(user.roleUnitsMap[this.selectedRole!.idRole!] ?? []), ...nuevasIds])
          ];
        });

        this.notificationService.success('Éxito', 'Cambios guardados exitosamente.');
        this.loadingInfo = false;
      },
      error: () => {
        this.notificationService.error('Error', 'Error al guardar asignaciones.');
        this.loadingInfo = false;
      }
    });
  }

  private removeAssignments(toRemove: UserRoleUnitDTO[], users: UserWithAssignments[]): void {
    toRemove.forEach(assignment => this.removeOnlyUnit(assignment, false));

    users.forEach(user => {
      const eliminadas = toRemove.filter(a => a.email === user.email).map(a => a.idUnit);

      user.unidadesAsignadas = user.unidadesAsignadas.filter(u => !eliminadas.includes(u));
      user.unidadesSeleccionadas = (user.unidadesSeleccionadas ?? []).filter(u => !eliminadas.includes(u));

      if (user.roleUnitsMap?.[this.selectedRole!.idRole!]) {
        user.roleUnitsMap[this.selectedRole!.idRole!] =
          user.roleUnitsMap[this.selectedRole!.idRole!].filter(u => !eliminadas.includes(u));
      }
    });

    this.notificationService.success('Éxito', 'Asignaciones eliminadas exitosamente.');
    this.loadingInfo = false;
  }

}