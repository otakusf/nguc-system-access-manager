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
    FieldsetModule
  ],
  templateUrl: './access-users.component.html',
  styleUrl: './access-users.component.scss'
})
export class AccessUsersComponent {
  assignments = signal<UserRoleUnitDTO[]>([]);
  selectAssignment: UserRoleUnitDTO | null = null;
  visible = false;
  userFound = false;
  email : string = '';


  constructor(private userRoleUnitService: UserRoleUnitService) {}

  fetchAssignmentsByEmail() {
    this.userRoleUnitService.getAssignmentsByEmail(this.email).subscribe({
      next: (res) => {
        this.assignments.set(res);
        this.userFound = true;
      },
      error: (err) => console.error('Error al obtener asignaciones', err)
    });
  }


  onNewSysteam() {
    this.selectAssignment = null;
    this.visible = true;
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

}
