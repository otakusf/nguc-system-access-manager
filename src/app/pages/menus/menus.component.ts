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
import { ConfirmationService, MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { MenusService } from '../../services/menus.service';
import { CrudMenuComponent } from '../../components/crud-menu/crud-menu.component';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { ApplicationService } from '../../services/application/application.service';
import { PanelModule } from 'primeng/panel';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-menus',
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
    CrudMenuComponent,
    PanelModule,
    ConfirmDialogModule
],
  providers: [ConfirmationService],
  templateUrl: './menus.component.html',
  styleUrl: './menus.component.scss'
})
export class MenusComponent {
  menus = signal<MenuDTO[]>([]);
  selectedMenu: MenuDTO | null = null;
  idApplication!: number;
  visible = false;
  isSubMenu = false;
  showAddMenu = false;
  applicationInfo?: ApplicationDTO;


  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private menuService: MenusService,
    private applicationService: ApplicationService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) { }

  selectApplication(menu: MenuDTO): void {
    this.selectedMenu = menu;
  }


  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.idApplication = +params['idApplication'];
      this.fetchMenusByApplication(this.idApplication);
      this.loadApplicationInfo(this.idApplication);

    });
  }


  fetchMenusByApplication(menu: number): void {
    console.log('Buscando menús y submenús para la aplicación ID:', menu);

    this.menuService.getMenusAndSubMenusByApplication(menu).subscribe({
      next: (response: MenuDTO[]) => {
        console.log('Menús recibidos: ', response);

        if (!Array.isArray(response) || response.length === 0) {
          console.warn("No se encontraron menús visibles.");
          this.menus.set([]);
          this.messageService.add({
            key: 'layout-toast',
            severity: 'warn',
            summary: 'Advertencia',
            detail: 'No existen menús disponibles en esta aplicación.'
          });
          return;
        }

        this.menus.set(response);
      },
      error: (error) => {
        console.error('Error al obtener menús:', error);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron obtener los menús.'
        });
      }
    });
  }


  onNewMenu(): void {
    this.selectedMenu = null;
    this.isSubMenu = false;
    this.showAddMenu = true;
  }


  onNewSubMenu(): void {
    if (!this.selectedMenu) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Atención',
        detail: 'Debe seleccionar un menú para crear un submenú.'
      });
      return;
    }
    this.isSubMenu = true;
    this.showAddMenu = true;
    this.selectedMenu = {
      idMenu: 0,
      nombre: '',
      descripcion: '',
      ruta: '',
      icono: '',
      orden: 1,
      url: false,
      urlExterna: false,
      menusVisibles: true,
      nivel: 1,
      idPadre: this.selectedMenu.idMenu ?? null,
      idApplication: this.idApplication,
      idCategory: null,
      idSubApplication: null
    };
  }

  showMenuEdit(menu: MenuDTO): void {
    this.visible = true;
    this.isSubMenu = menu.idPadre === 0 ? false : true;
    console.log(menu);
    this.selectedMenu = { ...menu };
    this.showAddMenu = true;
  }

  deleteMenu(idMenu: number): void {
    this.menuService.deleteMenu(idMenu).subscribe({
      next: () => {
        this.fetchMenusByApplication(this.idApplication);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Éxito',
          detail: 'Menú eliminado correctamente.'
        });
      },
      error: (error) => {
        console.error('Error al eliminar menú:', error);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar el menú.'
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

  goBackToApplications(): void {
    this.router.navigate(['/application']);
  }

  receiveDataUnit(evt: { close: boolean; refresh?: boolean }) {

    this.showAddMenu = false;
    this.visible = false;
    this.selectedMenu = null;

    if (evt?.refresh) {

      setTimeout(() => this.fetchMenusByApplication(this.idApplication), 0);
    }
  }


  // getOrderedMenus(): MenuDTO[] {
  //   const flatMenus = this.menus();
  //   const orderedMenus: MenuDTO[] = [];

  //   const addMenuWithChildren = (menu: MenuDTO, level: number = 0) => {
  //     menu['__nivelVisual'] = level;
  //     orderedMenus.push(menu);

  //     if (menu.subMenus && menu.subMenus.length > 0) {
  //       const sortedChildren = [...menu.subMenus].sort((a, b) => a.orden - b.orden);
  //       sortedChildren.forEach(child => addMenuWithChildren(child, level + 1));
  //     }
  //   };

  //   const rootMenus = flatMenus
  //     .filter(menu => menu.idPadre === null)
  //     .sort((a, b) => a.orden - b.orden);

  //   rootMenus.forEach(root => addMenuWithChildren(root));

  //   return orderedMenus;
  // }

  getOrderedMenus(): MenuDTO[] {
  const flatMenus = this.menus(); 
  const orderedMenus: MenuDTO[] = [];

  const addMenuWithChildren = (menu: MenuDTO, level: number = 0) => {

    (menu as any).__nivelVisual = level;
    orderedMenus.push(menu);

    if (menu.subMenus && menu.subMenus.length > 0) {
      const sortedChildren = [...menu.subMenus].sort((a, b) => a.orden - b.orden);
      sortedChildren.forEach(child => addMenuWithChildren(child, level + 1));
    }
  };

  const rootMenus = flatMenus
    .filter(menu => menu.idPadre === null)
    .sort((a, b) => a.orden - b.orden);

  rootMenus.forEach(root => addMenuWithChildren(root));

  console.log("MENUS ORDENADOS:", orderedMenus.map(m => ({
    id: m.idMenu,
    nombre: m.nombre,
    nivel: m.__nivelVisual
  })));

  return orderedMenus;
}


  confirmDelete(id: number) {
    this.confirmationService.confirm({
      message: '¿Está seguro que desea eliminar este menú?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      accept: () => {
        this.deleteMenu(id);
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
