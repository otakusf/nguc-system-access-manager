import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, signal } from '@angular/core';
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
import { ActivatedRoute, Router } from '@angular/router';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { MenusService } from '../../services/menus.service';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { ApplicationService } from '../../services/application/application.service';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';
import { MenuRoleDTO } from '../../declarations/interfaces/DTOs/menuRole.dto';


@Component({
  selector: 'assign-menu',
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
    ],
  templateUrl: './assign-menu.component.html',
  styleUrl: './assign-menu.component.scss'
})
export class AssignMenuComponent {
  idRole!: number;
  idApplication!: number;
  selectedMenuId: number | null = null;
  applicationInfo?: ApplicationDTO;
  selectedMenu: MenuDTO | null = null;
  availableMenus = signal<MenuDTO[]>([]);



  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private menuRoleService: MenuRoleService,
    private menusService: MenusService,
    private messageService: MessageService,
    private applicationService: ApplicationService
  ) { }

  ngOnInit(): void {
  this.route.params.subscribe(params => {
    this.idRole = +params['idRole'];
  });

  this.route.queryParams.subscribe(params => {
    this.idApplication = +params['idApplication'];
    if (this.idApplication) {
      this.fetchMenusForApplication(this.idApplication);
    }
  });

  this.loadApplicationInfo(this.idApplication);
  
}
  

  assignMenu(): void {
    if (!this.selectedMenuId) return;

    const dto: MenuRoleDTO= {
      idMenuRole: 0,
      idMenu: this.selectedMenuId,
      nombreMenu: '',
      idRole: this.idRole,
      nombreRole: '',
      tipoAplicacion: 'WEB'
    };

    this.menuRoleService.createMenuRole(dto).subscribe({
      next: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Menú asignado al rol correctamente.' });
        this.router.navigate(['/role', this.idApplication]);
      },
      error: () => {
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo asignar el menú.' });
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/role', this.idApplication]);
  }


fetchMenusForApplication(idApplication: number): void {
  this.menusService.getMenusAndSubMenusByApplication(idApplication).subscribe({
    next: (menus) => {
      console.log('Menús traídos desde el backend:', menus);
      this.availableMenus.set(menus);
    },
    error: () => {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar los menús de la aplicación.'
      });
    }
  });
}

loadApplicationInfo(id: number): void {
  this.applicationService.getApplicationById(id).subscribe({
    next: (app) => {
      this.applicationInfo = app;
    },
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
