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
import { RoleDTO } from '../../declarations/dto/RoleDTO';
import { CrudApplicationComponent } from '../../components/crud-application/crud-application.component';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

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
    IconFieldModule,
    InputIconModule,
    CrudApplicationComponent,
    ConfirmDialogModule
  ],
  providers: [ConfirmationService],
  templateUrl: './application.component.html',
  styleUrl: './application.component.scss'
})


export class ApplicationComponent {
  applications = signal<ApplicationDTO[]>([]);
  applicationEdit = signal<ApplicationDTO>(this.initApplication());
  selectedApplication: ApplicationDTO | null = null;
  selectedRole: RoleDTO | null = null;
  visible = false;
  showAddApplication = false;


  constructor(
    private applicationService: ApplicationService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private router: Router,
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
    this.selectedApplication = null;
    this.showAddApplication = true;
    this.visible = true;
  }

  onViewMenu(): void {
    if (!this.selectedApplication) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Atención',
        detail: 'Seleccione una aplicación primero.'
      });
      return;
    }
    console.log('Navegando a Menús con ID:', this.selectedApplication.idApplication);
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
    console.log('Navegando a Roles con ID:', this.selectedApplication.idApplication);
    this.router.navigate(['/role', this.selectedApplication.idApplication]);
  }

  showApplicationEdit(application: ApplicationDTO): void {
    this.applicationEdit.set({ ...application });
    this.visible = true;
    console.log(application);
    this.selectedApplication = { ...application };
    this.showAddApplication = true;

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

  receiveDataUnit(evt: { close: boolean; refresh?: boolean }) {
    if (evt?.close) {
      this.showAddApplication = false;
      this.visible = false;
      this.selectedApplication = null;
    }
    if (evt?.refresh) {
      this.fetchApplications();
    }
  }


  confirmDelete(id: number) {
    this.confirmationService.confirm({
      message: '¿Está seguro que desea eliminar esta aplicación?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      accept: () => {
        this.deleteApplication(id);
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelado',
          detail: 'La eliminación fue cancelada'
        });
      }
    });
  }


}
