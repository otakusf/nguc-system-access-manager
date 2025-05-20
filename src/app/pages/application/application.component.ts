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

@Component({
  selector: 'app-application',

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
    ApplicationFormComponent,
    IconFieldModule,
    InputIconModule

  ],

  templateUrl: './application.component.html',
  styleUrl: './application.component.scss'
})


export class ApplicationComponent {
  applications = signal<ApplicationDTO[]>([]);
  applicationEdit = signal<ApplicationDTO>(this.initApplication());
  selectedApplication: ApplicationDTO | null = null;
  selectedRole: RoleDTO | null = null;
  visible = false;


  constructor(
    private applicationService: ApplicationService,
    private messageService: MessageService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.fetchApplications();
  }

   initApplication(): ApplicationDTO {
    return {
      idApplication: 0,
      nombre: '',
      descripcion: '',
      codigoApp: '',
      url: '',
      urlAlternativo: '',
      subDominio: '',
      urlImagen: '',
      visiblePublico: false,
      vistaIconos: false,
      menus: [],
      subApplications: []
    };
  }

  // Obtener todas las aplicaciones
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

  // Confirmar la creación o actualización de la aplicación
  onDialogConfirm(applicationInfo: ApplicationDTO): void {
    this.visible = false;

    if (applicationInfo.idApplication === 0) {
      this.createApplication(applicationInfo);
    } else {
      this.updateApplication(applicationInfo);
    }
  }


  //  Abre el diálogo para nueva aplicación
  onNewApplication(): void {
    this.applicationEdit.set(this.initApplication());
    this.visible = true;
  }

  onNewMenu(): void {
    if (!this.selectedApplication) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Atención',
        detail: 'Seleccione una aplicación primero.'
      });
      return;
    }
    console.log('Navegando a Menús con ID:', this.selectedApplication.idApplication); // Debugging
    this.router.navigate([`menu/${this.selectedApplication.idApplication}`]);
  }

  onViewRoles(): void {
    if (!this.selectedApplication) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Atención',
        detail: 'Seleccione una aplicación primero.'
      });
      return;
    }
    console.log('Navegando a Roles con ID:', this.selectedApplication.idApplication); // Debugging
    this.router.navigate(['/role', this.selectedApplication.idApplication]);
  }

  showApplicationEdit(application: ApplicationDTO): void {
    const updatedApplication: ApplicationDTO = {
      ...this.initApplication(),
      ...application,
      menus: application.menus || [],
      subApplications: application.subApplications || []
    };

    this.applicationEdit.set(updatedApplication);
    this.visible = true;
  }


  createApplication(application: ApplicationDTO): void {
    this.applicationService.createApplication(application).subscribe({
      next: (response) => {
        console.log('Aplicación creada:', response);
        this.fetchApplications();
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Aplicación creada correctamente.' });
      },
      error: (error) => {
        console.error('Error al crear aplicación:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo crear la aplicación.' });
      }
    });
  }


  updateApplication(application: ApplicationDTO): void {
    this.applicationService.updateApplication(application.idApplication, application).subscribe({
      next: (response) => {
        console.log('Aplicación actualizada:', response);
        this.fetchApplications();
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Aplicación actualizada correctamente.' });
      },
      error: (error) => {
        console.error('Error al actualizar aplicación:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la aplicación.' });
      }
    });
  }


  deleteApplication(id: number): void {
    this.applicationService.deleteApplication(id).subscribe({
      next: () => {
        console.log('Aplicación eliminada');
        this.fetchApplications();
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Aplicación eliminada correctamente.' });
      },
      error: (error) => {
        console.error('Error al eliminar aplicación:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo eliminar la aplicación.' });
      }
    });
  }



}