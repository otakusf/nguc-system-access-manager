import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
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
import { MenuFormComponent } from "../../components/menu-form/menu-form.component";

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
    MenuFormComponent
],
  templateUrl: './menus.component.html',
  styleUrl: './menus.component.scss'
})
export class MenusComponent {
  menus = signal<MenuDTO[]>([]);
  menuEdit = signal<MenuDTO>(this.initMenu());
  selectedMenu: MenuDTO | null = null;
  idApplication!: number;
  visible = false;
  isSubMenu = false;

  constructor(
    private route: ActivatedRoute,
    private menuService: MenusService,
    private messageService: MessageService,
  ) { }

  selectApplication(menu: MenuDTO): void {
    this.selectedMenu = menu;
  }

  initMenu(): MenuDTO {
    return {
      idMenu: 0,
      nombre: '',
      descripcion: '',
      icono: '',
      orden: 0,
      ruta: '',
      requiereUnidad: false,
      url: false,
      urlExterna: false,
      menusVisibles: false,
      nivel: 0,
      idPadre: 0,
      idApplication: 0,
      subMenus: [],
      Unit: []
    };
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.idApplication = +params['idApplication']; 
      this.fetchMenusByApplication(this.idApplication);
    });
  }

  
  fetchMenusByApplication(menu: number): void {
    console.log('Buscando menús y submenús para la aplicación ID:', menu);
  
    this.menuService.getMenusAndSubMenusByApplication(menu).subscribe({
      next: (response: MenuDTO[]) => {
        console.log('Menús recibidos:', response);
  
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
  
  

  onNewMenu(isSubMenu: boolean = false): void {
    this.isSubMenu = isSubMenu;
    if (isSubMenu && !this.selectedMenu) {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'Debe seleccionar un menú padre antes de agregar un submenú.'
      });
      return;
    }

    this.menuEdit.set({
      ...this.initMenu(),
      idApplication: this.idApplication,
      idPadre: isSubMenu ? this.selectedMenu?.idMenu ?? 0 : 0
    });
    this.visible = true;
  }

  // onDialogConfirm(menuInfo: MenuDTO): void {
  //   this.visible = false;
  //   menuInfo.idApplication = this.idApplication;
  //   if (!menuInfo.idPadre) menuInfo.url = false;
  //   menuInfo.idMenu === 0 ? this.createMenu(menuInfo) : this.updateMenu(menuInfo);
  // }

  onDialogConfirm(menuInfo: MenuDTO): void {
    this.visible = false;
    menuInfo.idApplication = this.idApplication;  
  
    if (!menuInfo.idPadre) menuInfo.idPadre = null; 
  
    menuInfo.idMenu === 0 ? this.createMenu(menuInfo) : this.updateMenu(menuInfo);
  }

  
  createMenu(menu: MenuDTO): void {
    this.menuService.createMenu(menu).subscribe({
      next: () => {
        this.fetchMenusByApplication(this.idApplication);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Éxito',
          detail: 'Menú creado correctamente.'
        });
      },
      error: (error) => {
        console.error('Error al crear menú:', error);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo crear el menú.'
        });
      }
    });
  }

  showMenuEdit(menu: MenuDTO): void {
    const updatedMenu: MenuDTO = {
      ...this.initMenu(),
      ...menu,
      idApplication: this.idApplication,
      subMenus: menu.subMenus || []
    };

    this.menuEdit.set(updatedMenu);
    this.visible = true;
  }

  updateMenu(menu: MenuDTO): void {
    this.menuService.updateMenu(menu.idMenu, menu).subscribe({
      next: () => {
        this.fetchMenusByApplication(this.idApplication);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Éxito',
          detail: 'Menú actualizado correctamente.'
        });
      },
      error: (error) => {
        console.error('Error al actualizar menú:', error);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo actualizar el menú.'
        });
      }
    });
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
}

