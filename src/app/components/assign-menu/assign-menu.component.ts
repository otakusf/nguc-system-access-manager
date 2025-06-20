import { Component, Input, signal } from '@angular/core';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { ActivatedRoute, Router } from '@angular/router';
import { MenusService } from '../../services/menus.service';
import { MenuRoleService } from '../../services/menu-role/menu-role.service';
import { MessageService } from 'primeng/api';
import { MenuRoleDTO } from '../../declarations/interfaces/DTOs/menuRole.dto';
import { DropdownModule } from 'primeng/dropdown';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';


@Component({
  selector: 'assign-menu',
  imports: [
    CommonModule,
    FormsModule,  
    DropdownModule,
    ButtonModule
  ],
  templateUrl: './assign-menu.component.html',
  styleUrl: './assign-menu.component.scss'
})
export class AssignMenuComponent {
  idRole!: number;
  idApplication!: number;
  selectedMenuId: number | null = null;
  menus = signal<MenuDTO[]>([]);


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private menuRoleService: MenuRoleService,
    private messageService: MessageService,
    private menusService: MenusService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.idRole = +params['idRole'];
      this.idApplication = +params['idApplication'];
    });
  }


  assignMenu(): void {
    if (!this.selectedMenuId) return;

    const dto: MenuRoleDTO = {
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

  loadMenusDisponibles(): void {
  this.menuRoleService.findMenusByRoleAndApplication(this.idRole, this.idApplication).subscribe({
    next: (asignados) => {
      const idsAsignados = new Set(asignados.map(mr => mr.idMenu));

      this.menusService.getMenusAndSubMenusByApplication(this.idApplication).subscribe({
        next: (todos) => {
          const disponibles = todos.filter(menu => !idsAsignados.has(menu.idMenu));
          this.menus.set(disponibles);
        },
        error: () => {
          this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudieron obtener los menús' });
        }
      });
    },
    error: () => {
      this.messageService.add({ key: 'layout-toast', severity: 'warn', summary: 'Advertencia', detail: 'No se pudo obtener menús asignados.' });
    }
  });
}

}
