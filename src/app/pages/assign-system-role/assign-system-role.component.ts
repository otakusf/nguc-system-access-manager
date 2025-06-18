import { Component, Input, signal} from '@angular/core';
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
    InputIconModule
  ],
  templateUrl: './assign-system-role.component.html',
  styleUrl: './assign-system-role.component.scss'
})
export class AssignSystemRoleComponent {
  assignments = signal<UserRoleUnitDTO[]>([]);
  selectAssignment: UserRoleUnitDTO | null = null;
  visible = false;
  userFound = false;
  showAddSystem = false;
  showAddUnit = false;
  email : string = '';

  constructor(

      private userRoleUnitService: UserRoleUnitService,
      private messageService: MessageService
    
    ) {}

    ngOnInit(): void {
      this.loadAllAssignments(); 
    }


  goHome() {
    window.location.href = '/';
  }

  loadAllAssignments(): void {
  this.userRoleUnitService.getAll().subscribe({
    next: (res) => {
      this.assignments.set(res);
      this.userFound = true;
      this.messageService.add({
        key: 'layout-toast',
        severity: 'success',
        summary: 'Carga completa',
        detail: 'Todos los sisetmas fueron cargados correctamente'
      });
    },
    error: (err) => {
      console.error('Error al cargar todos los usuarios', err);
      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar los usuarios'
      });
    }
  });
}



agregateSystem(userRoleUnitDTO: UserRoleUnitDTO): void {
  this.showAddSystem = true;
  this.showAddUnit = false;
  this.visible = true;
}


}
