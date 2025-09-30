import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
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
import { MessagesModule } from 'primeng/messages';
import { MessageService } from 'primeng/api';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';
import { UnitDTO } from '../../declarations/interfaces/DTOs/unit.dto';
import { UnitService } from '../../services/unit/unit.service';
import { RoleService } from '../../services/role/role.service';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { ApplicationService } from '../../services/application/application.service';
import { PanelModule } from 'primeng/panel';

@Component({
  selector: 'app-roles-units',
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
    MessagesModule,
    PanelModule
  ],
  templateUrl: './roles-units.component.html',
  styleUrl: './roles-units.component.scss'
})

export class RolesUnitsComponent {
  unassignedRoles: RoleDTO[] = [];
  applicationInfo?: ApplicationDTO;
  @Input() userEmail: string = '';
  @Input() idApplication!: number;
  @Output() dataEmitter = new EventEmitter<boolean>();
  roles: RoleDTO[] = [];
  allUnits: UnitDTO[] = [];
  roleUnitSelection: { [idRole: number]: number[] } = {};


  constructor(
    private unitService: UnitService,
    private userRoleUnitService: UserRoleUnitService,
    private messageService: MessageService,
    private roleService: RoleService,
    private applicationService: ApplicationService
  ) { }

  ngOnInit(): void {
    if (this.idApplication && this.userEmail) {
      this.loadUnassignedRoles();
      this.loadUnits();
      this.loadApplicationInfo(this.idApplication);
    }
  }

  loadUnassignedRoles(): void {
    if (!this.idApplication || !this.userEmail) {
      console.warn('Faltan parámetros para cargar roles no asignados');
      return;
    }

    this.roleService.getUnassignedRolesByAppAndEmail(this.idApplication, this.userEmail)
      .subscribe({
        next: (roles) => {
          this.unassignedRoles = roles;
          if (roles?.length > 0) {
            this.messageService.add({
              key: 'layout-toast',
              severity: 'success',
              summary: 'Carga exitosa',
              detail: `Se encontraron ${roles.length} roles que no han sido asignados.`
            });
          } else {
            this.messageService.add({
              key: 'layout-toast',
              severity: 'warn',
              summary: 'Sin resultados',
              detail: 'No existen roles pendientes de asignación.'
            });
          }
          console.log('Roles no asignados:', roles);
        },
        error: (error) => {
          console.error('Error al cargar roles no asignados', error);
          this.unassignedRoles = [];
          this.messageService.add({
            key: 'layout-toast',
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los roles no asignados'
          });
        }
      });
  }


  loadUnits(): void {
    this.unitService.getAllUnits().subscribe({
      next: (units) => {
        this.allUnits = units;
      },
      error: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las unidades' });
      }
    });
  }

  saveAssignment(idApplication: number, idRole: number): void {
    const unidades = this.roleUnitSelection[idRole] ?? [];

    if (unidades.length === 0) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Unidades no seleccionadas',
        detail: 'Seleccione al menos una unidad antes de asignar.'
      });
      return;
    }

    if (!idApplication || !idRole || !this.userEmail) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Datos faltantes',
        detail: 'No se puede crear la asignación porque faltan datos clave.'
      });
      return;
    }

    const payload: UserRoleUnitDTO[] = unidades.map(idUnidad => ({
      idApplication,
      idRole,
      idUnit: idUnidad,
      email: this.userEmail,
      tipoAplicacion: 'WEB'
    }));

    console.log('Payload enviado desde saveAssignment:', payload);

    this.userRoleUnitService.bulkCreate(payload).subscribe({
      next: (res) => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Asignación exitosa',
          detail: `Se asignaron ${res.length} unidad(es) correctamente.`
        });
        this.loadUnassignedRoles();
        delete this.roleUnitSelection[idRole];
        this.dataEmitter.emit(true);
      },
      error: (err) => {
        console.error('Error al asignar unidades:', err);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo completar la asignación.'
        });
      }
    });
  }

  goHome(): void {
    this.dataEmitter.emit(false);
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
}
