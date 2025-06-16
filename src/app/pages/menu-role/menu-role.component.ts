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
import { ApplicationFormComponent } from '../../components/application-form/application-form.component';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { Router } from '@angular/router';
import { RoleDTO } from '../../declarations/dto/RoleDTO';
import { FieldsetModule } from 'primeng/fieldset';


@Component({
  selector: 'app-menu-role',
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
  templateUrl: './menu-role.component.html',
  styleUrl: './menu-role.component.scss'
})
export class MenuRoleComponent {
  applications = signal<ApplicationDTO[]>([]);
  selectedApplication: ApplicationDTO | null = null;
  selectedRole: RoleDTO | null = null;
  visible = false;

  constructor(
    private applicationService: ApplicationService,
    private messageService: MessageService,
    private router: Router) {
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
        console.error('Error al obtener aplicaciones:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron obtener las aplicaciones.' });
      }
    });
  }

  onNewApplication(): void {
  }
}
