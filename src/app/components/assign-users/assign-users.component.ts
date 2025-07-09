import { Component, signal } from '@angular/core';
import { ApplicationService } from '../../services/application/application.service';
import { CommonModule } from '@angular/common';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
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
import { MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { Router } from '@angular/router';

import { FieldsetModule } from 'primeng/fieldset';
import { UserRoleUnitComponent } from '../../pages/user-role-unit/user-role-unit.component';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';


@Component({
  selector: 'app-assign-users',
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
      UserRoleUnitComponent
    ],
  templateUrl: './assign-users.component.html',
  styleUrl: './assign-users.component.scss'
})
export class AssignUsersComponent {
  applications = signal<ApplicationDTO[]>([]);
  selectedApplication: ApplicationDTO | null = null;
  selectedRole: RoleDTO | null = null;
  visible = false;
  showUserRoleUnit = false;
  

  constructor(
    private applicationService: ApplicationService,
    private messageService: MessageService,
    private router: Router
  ) {
  }

  ngOnInit() {
    this.fetchApplications();
  }

  fetchApplications(): void {
    this.applicationService.getAllApplications().subscribe({
      next: (response) => {
        this.applications.set(response);
        console.log('Aplicaciones:', response);
      },
      error: (error) => {
        console.error('Error al obtsener aplicaciones:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron obtener las aplicaciones.' });
      }
    });
  }

  onUserRoleUnit(): void {
  if (!this.selectedApplication) {
    this.messageService.add({ key: 'layout-toast', severity: 'warn', summary: 'Atención', detail: 'Debe seleccionar una aplicación.' });
    return;
  }
  this.showUserRoleUnit = true;
}

receiveDataUnit(event: any){
    this.showUserRoleUnit = false;
  }
  
  goBackToApplications(): void {
  this.router.navigate(['/application']);
  this.messageService.add({
    key: 'layout-toast',
    severity: 'info',
    summary: 'Información',
    detail: 'Volviendo a la lista de aplicaciones.'
  });
}

}
