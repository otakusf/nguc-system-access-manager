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
import { catchError, forkJoin, map, of } from 'rxjs';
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

    this.loadingInfo = true
    this.usersService.getUserByEmail(trimmedEmail).subscribe({
      next: (user: UserDTO) => {
        
        const extendedUser: UserWithAssignments = {
          ...user,
          unidadesAsignadas: [],
          asignado: false,
          unidadesSeleccionadas: [],
          roleUnitsMap: {}
        };

        // if (!this.selectedRole || this.unitsByRole.length === 0) {
        //   this.messageService.add({
        //     key: 'layout-toast',
        //     severity: 'warn',
        //     summary: 'Faltan datos',
        //     detail: 'Debes seleccionar un rol con unidades para validar asignaciones.'
        //   });
        //   return;
        // }
        if (!this.selectedRole || this.unitsByRole.length === 0) {
          this.users.push(extendedUser);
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
          extendedUser.unidadesSeleccionadas = [];

          this.users.push(extendedUser);
          this.loadingInfo = false; 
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

        // if (roles.length > 0) {
        //   this.onSelectRole(roles[0]);
        // }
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

    this.userRoleUnitService.getUnitsByApplicationAndRole(this.idApplication!, role.idRole!)
      .subscribe({
        next: (units) => {
          if (!units || units.length === 0) {
            this.unitsByRole = [...this.allUnits];
            role.units = [...this.allUnits];

            this.users.forEach(user => {
              user.unidadesAsignadas = [];

              user.asignado = false;
            });

            return;
          }

          this.unitsByRole = units;
          role.units = units;

          this.users.forEach(user => {
            user.roleUnitsMap ??= {};

            const roleAssignments: number[] = [];

            const checks = this.unitsByRole.map(unit =>
              this.userRoleUnitService.findByAppEmailRoleUnit(
                this.idApplication!,
                user.email,
                role.idRole!,
                unit.idUnit
              ).pipe(
                map(resp => ({ unitId: unit.idUnit, assigned: !!resp?.idUserRoleUnit })),
                catchError(err => {
                  if (err.status === 404) return of({ unitId: unit.idUnit, assigned: false });
                  return of({ unitId: unit.idUnit, assigned: false });
                })
              )
            );

            forkJoin(checks).subscribe(results => {
              results.forEach(r => {
                if (r.assigned) roleAssignments.push(r.unitId);
              });

              user.roleUnitsMap![role.idRole!] = roleAssignments;
              user.unidadesAsignadas = roleAssignments;
              user.unidadesSeleccionadas = [...roleAssignments];
              user.asignado = roleAssignments.length > 0;
            });
          });

        },
        error: () => {
          this.unitsByRole = [];
          this.messageService.add({
            key: 'layout-toast',
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron obtener las unidades asociadas al rol.'
          });
        }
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




  saveChanges(): void {
    this.loadingInfo = true;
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
      const unidades = user.unidadesSeleccionadas ?? [];

      const isNewRole = (this.selectedRole?.units?.length ?? 0) === this.allUnits.length;

      unidades.forEach(unitId => {
        const yaAsignado = user.unidadesAsignadas?.includes(unitId);


        if (isNewRole || !yaAsignado) {
          assignmentsToCreate.push({
            email: user.email,
            idApplication: this.idApplication!,
            idRole: this.selectedRole!.idRole!,
            idUnit: unitId,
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
        this.loadingInfo = false;
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Éxito',
          detail: 'Asignaciones creadas exitosamente.'
        });

        selectedUsers.forEach(user => user.selected = false);
      },
      error: () => {
        this.loadingInfo = false;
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

    const possibleKeys = ['email', 'correo', 'correo electrónico', 'mail'];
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
        detail: 'No se encontraron correos nuevos en el archivo. Ya están en la lista o la columna no fue reconocida.'
      });
      return;
    }

    const MAX_TO_SEARCH = 15;
    const emailsToSearch = uniqueEmails.slice(0, MAX_TO_SEARCH);
    const skippedCount = uniqueEmails.length - emailsToSearch.length;

    if (skippedCount > 0) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'info',
        summary: 'Carga parcial',
        detail: `Se procesaron solo los primeros ${MAX_TO_SEARCH} correos. ${skippedCount} fueron ignorados para evitar demoras.`
      });
    }

    emailsToSearch.forEach(email => {
      this.email = email;
      this.fetchAssignmentsByEmail();
    });
  };

  if (extension === 'csv') {
    reader.readAsText(file); 
  } else {
    reader.readAsArrayBuffer(file); 
  }
}




}