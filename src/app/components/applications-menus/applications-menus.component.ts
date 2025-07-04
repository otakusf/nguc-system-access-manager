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
import { TreeNode } from 'primeng/api';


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
    TreeModule],

  templateUrl: './applications-menus.component.html',
  styleUrl: './applications-menus.component.scss'
})
export class ApplicationsMenusComponent {
  applicationMenus: ApplicationMenusDTO[] = [];
  errorMessage: string = '';
  @Output() dataEmitter = new EventEmitter<any>();
  treeMenus: TreeNode[] = [];

  constructor(
    private menusService: MenusService
  ) {}

  ngOnInit(): void {
    this.loadApplicationsWithMenus();
  }

  loadApplicationsWithMenus(): void {
    this.menusService.getApplicationsWithMenus().subscribe({
      next: (data) => {
        this.applicationMenus = data;
        console.log('Aplicaciones con menús:', data);
      },
      error: (err) => {
        this.errorMessage = err.message || 'Error al cargar los menús';
      }
    });
  }

  goHome(): void {
    this.dataEmitter.emit(false);
  }

  saveMenuRole(): void {
    }


  buildTreeMenus() {
  this.treeMenus = this.applicationMenus.map(app => {
    return {
      label: app.nombreAplicacion,
      children: app.menus
        .filter(menu => !menu.idPadre)
        .map(parent => ({
          label: parent.nombre,
          data: parent,
          children: app.menus
            .filter(sub => sub.idPadre === parent.idMenu)
            .map(sub => ({
              label: sub.nombre,
              data: sub
            }))
        }))
    };
  });
}
}
