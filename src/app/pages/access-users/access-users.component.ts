import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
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
import { MessageService } from 'primeng/api';
import { AssignSystemRoleComponent } from '../assign-system-role/assign-system-role.component';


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
    AssignSystemRoleComponent

  ],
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
  email : string = '';
  
  constructor(
    private userRoleUnitService: UserRoleUnitService,
    private messageService: MessageService
  
  ) {}

  fetchAssignmentsByEmail() {
  const trimmedEmail = this.email.trim();

  if (!trimmedEmail) {
    this.messageService.clear();
    this.messageService.add({
      key: 'layout-toast',
      severity: 'warn',
      summary: 'Correo requerido',
      detail: 'Por favor, ingresa un correo electrónico o Username válido'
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

  goHome() {
    this.showUser = false;
  }

  onNewSysteam() {
    this.selectAssignment = null;
    this.visible = true;
    this.showAddSystem = true;
    this.showUser = false;

  }

  onAgregateRole(assignment: UserRoleUnitDTO) {
    this.selectAssignment = assignment;
    this.visible = true;
  }

  onDeleteSysteam(assignment: UserRoleUnitDTO) {
    // this.userRoleUnitService.deleteAssignment(assignment.id).subscribe({
    //   next: () => {
    //     this.assignments.set(this.assignments().filter(a => a.id !== assignment.id));
    //   },
    //   error: (err) => console.error('Error al eliminar asignación', err)
    // });
  }


  onNewUnit () {
    this.selectAssignment = null;
    this.visible = true;
    this.showUser = false;
    this.showAddUnit = true;
  }

  receiveDataUnit(event: any){
    this.showAddUnit = false;
    this.showAddSystem = false;
    this.showUser = true;
  }

}
