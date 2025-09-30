import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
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
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { UserRoleUnitDTO } from '../../declarations/interfaces/DTOs/userRoleUnit.dto';
import { UserRoleUnitService } from '../../services/user-role-unit/user-role-unit.service';
import { MessageService } from 'primeng/api';
import { ApplicationAssignmentsDTO } from '../../declarations/interfaces/DTOs/applicationAssignments.dto';
import { UnitDTO } from '../../declarations/interfaces/DTOs/unit.dto';
import { UnitService } from '../../services/unit/unit.service';
import { DropdownModule } from 'primeng/dropdown';
import { LoadingFrogComponent } from "../../components/loading-frog/loading-frog/loading-frog.component";

@Component({
  selector: 'assign-system-role',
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
    DropdownModule,
    LoadingFrogComponent
  ],
  templateUrl: './assign-system-role.component.html',
  styleUrl: './assign-system-role.component.scss'
})
export class AssignSystemRoleComponent {
  assignments = signal<ApplicationAssignmentsDTO[]>([]);
  selectAssignment: UserRoleUnitDTO | null = null;
  visible = false;
  userFound = false;
  showAddSystem = false;
  showAddUnit = false;
  allUnits: UnitDTO[] = [];
  @Input() userEmail: string = '';
  @Output() dataEmitter = new EventEmitter<any>();
  loadingInfo = false;

  constructor(
    private unitService: UnitService,
    private userRoleUnitService: UserRoleUnitService,
    private messageService: MessageService

  ) { }

  ngOnInit(): void {
    this.loadAllAssignments();
    this.loadAllUnits();
  }


  goHome(): void {
    this.dataEmitter.emit(false);
  }

  loadAllAssignments(): void {
    this.loadingInfo = true;
    this.userRoleUnitService.getGroupedAssignments().subscribe({
      next: (res) => {
        this.loadingInfo = false;

        res.forEach(app => {
          app.asignaciones.forEach((assignment: UserRoleUnitDTO) => {
            if (assignment.idApplication && assignment.idRole) { 
            this.userRoleUnitService.getUnitsByAppEmailAndRole(
              assignment.idApplication!,
              this.userEmail,
              assignment.idRole!
            ).subscribe(units => {

              assignment.unidadesSeleccionadas = units.map(u => u.idUnit);
            });
            }
          });
        });

        this.assignments.set(res);
        this.userFound = true;

        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Carga completa',
          detail: 'Sistemas agrupados cargados correctamente'
        });
      },
      error: (err) => {
        this.loadingInfo = false;
        console.error('Error al cargar los sistemas agrupados', err);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los sistemas agrupados'
        });
      }
    });
  }


  loadAllUnits(): void {
    this.unitService.getAllUnits().subscribe(units => {
      this.allUnits = units;
    });
  }

  agregateSystem(assignment: UserRoleUnitDTO): void {

    const unidades = assignment.unidadesSeleccionadas ?? [];

    if (unidades.length === 0) {

      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Unidades no seleccionadas',
        detail: 'Seleccione al menos una unidad antes de asignar.'
      });
      return;
    }

    if (!assignment.idApplication || !assignment.idRole || !this.userEmail) {

      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Datos faltantes',
        detail: 'No se puede crear la asignación porque faltan datos clave.'
      });
      return;
    }

    const payload: UserRoleUnitDTO[] = unidades.map(idUnidad => ({
      idApplication: assignment.idApplication,
      idRole: assignment.idRole,
      idUnit: idUnidad,
      email: this.userEmail,
      tipoAplicacion: assignment.tipoAplicacion ?? 'WEB'
    }));


    this.userRoleUnitService.bulkCreateNoValidation(payload).subscribe({
      next: (res) => {
        const total = payload.length;
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Asignación exitosa',
          detail: `Se asignaron ${total} unidad(es) correctamente.`
        });
        this.loadAllAssignments();
        this.visible = false;
        this.loadingInfo = false;
      },
      error: (err) => {

        console.error('Error al asignar unidades:', err);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo completar la asignación.'
        });
        this.loadingInfo = false;
      }


    });
  }

  cancelDialog(): void {
    this.visible = false;
    this.selectAssignment = null;
    this.showAddSystem = false;
    this.showAddUnit = false;

  }

}
