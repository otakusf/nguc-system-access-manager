import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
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
import { MenusService } from '../../services/menus.service';
import { CheckboxModule } from 'primeng/checkbox';
import { PanelModule } from 'primeng/panel';
import { ApplicationMenusDTO } from '../../declarations/interfaces/DTOs/applicationMenus.dto';
import { TreeModule } from 'primeng/tree';
import { MessageService, TreeNode } from 'primeng/api';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { CreateMenuRoleDTO } from '../../declarations/interfaces/DTOs/createmenuRole.dto';
import { LoadingFrogComponent } from "../loading-frog/loading-frog/loading-frog.component";


@Component({
  selector: 'app-applications-menus',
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
    CheckboxModule,
    PanelModule,
    TreeModule,
    LoadingFrogComponent
  ],

  templateUrl: './applications-menus.component.html',
  styleUrl: './applications-menus.component.scss'
})
export class ApplicationsMenusComponent {
  applicationMenus: ApplicationMenusDTO[] = [];
  errorMessage: string = '';
  @Output() dataEmitter = new EventEmitter<any>();
  treeMenus: TreeNode[] = [];
  selectedMenus: any[] = [];
  selectedMenusMap: { [idApp: number]: TreeNode<MenuDTO>[] } = {};
  @Input() idRole?: number;
  loadingInfo: boolean = false;



  constructor(
    private menusService: MenusService,
    private menuRoleService: MenuRoleService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.loadApplicationsWithMenus();
  }

  loadApplicationsWithMenus(): void {
    this.loadingInfo = true;
    this.menusService.getApplicationsWithMenus().subscribe({
      next: (data) => {
        this.loadingInfo = false;
        this.applicationMenus = data;
        console.log('Aplicaciones con menús:', data);
      },
      error: (err) => {
        this.loadingInfo = false;
        this.errorMessage = err.message || 'Error al cargar los menús';
      }
    });
  }

  goHome(): void {
    this.dataEmitter.emit(false);
  }

  saveMenuRole(): void {
    if (this.idRole === undefined) {
      this.errorMessage = 'No se ha recibido un rol válido.';
      return;
    }

    const idRole = this.idRole;
    const menusToAssign: CreateMenuRoleDTO[] = [];

    this.applicationMenus.forEach(app => {
      const tipoAplicacion = app.tipoAplicacion ?? 'WEB';

      app.menus
        .filter(menu => menu.checked)
        .forEach(menu => {
          menusToAssign.push({
            idMenu: menu.idMenu,
            idRole: idRole,
            tipoAplicacion: tipoAplicacion
          });
        });
    });

    if (menusToAssign.length === 0) {
      this.errorMessage = 'Debe seleccionar al menos un menú.';
      return;
    }
    console.log('Payload enviado:', menusToAssign);

    this.menuRoleService.createMenuRoleList(menusToAssign).subscribe({
      next: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Éxito',
          detail: 'Menús asignados correctamente.'
        });
        this.dataEmitter.emit(false);
      },
      error: (err: any) => {
        this.errorMessage = 'Error al guardar asignaciones.';
        console.error(err);
      }
    });
  }




  buildTreeMenus(): void {
    this.applicationMenus.forEach(app => {
      const parentMenus = app.menus.filter(menu => !menu.idPadre);

      const tree: TreeNode<MenuDTO>[] = parentMenus.map(parent => ({
        label: parent.nombre,
        key: String(parent.idMenu),
        data: parent,
        children: app.menus
          .filter(child => child.idPadre === parent.idMenu)
          .map(child => ({
            label: child.nombre,
            key: String(child.idMenu),
            data: child,
            children: []
          }))
      }));

      (app as any).treeMenus = tree;
    });
  }

  getMenuById(app: ApplicationMenusDTO, idMenu: number): MenuDTO | undefined {
    return app.menus.find(m => m.idMenu === idMenu);
  }


}
