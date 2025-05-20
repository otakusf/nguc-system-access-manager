import { Component, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserRoleUnitService } from '../../services/user-role-unit/user-role-unit.service';
import { MessageService } from 'primeng/api';
import { RoleService } from '../../services/role/role.service';
import { CommonModule } from '@angular/common';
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
import { RoleFormComponent } from '../../components/role-form/role-form.component';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';

@Component({
  selector: 'app-role',
  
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
    RoleFormComponent
  ],


  templateUrl: './role.component.html',
  styleUrl: './role.component.scss'
})
export class RoleComponent {
  selectedRole: RoleDTO | null = null;
  roleEdit = signal<RoleDTO>(this.initRole());
  idApplication!: number;
  role = signal<RoleDTO[]>([]);
  visible = false;


  constructor(
    private route: ActivatedRoute,
    private userRoleUnitService: UserRoleUnitService,
    private roleService: RoleService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.idApplication = +params['idApplication'];
      this.fetchRoles();
    });
  }

  initRole(): RoleDTO {
      return {
        idRole: 0,
        nombre: '',
        descripcion: ''
      };
    }


    onDialogConfirm(roleInfo: RoleDTO): void {
      this.visible = false;
      if (roleInfo.idRole === 0) {
        this.createRole(roleInfo);
      }
      else {
        this.updateRole(roleInfo);
      }
    }

    onNewRole(): void {
      this.visible = true;
      this.roleEdit.set(this.initRole());
    }

        
  createRole(role: RoleDTO): void {
      this.roleService.createRole(role).subscribe({
        next: (response) => {
          console.log('Aplicación creada:', response);
          this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Rol creado correctamente.' });
        },
        error: (error) => {
          console.error('Error al crear el Rol:', error);
          this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo crear el Rol.' });
        }
      });
    }

  updateRole(role: RoleDTO): void {
    this.roleService.updateRole(role.idRole, role).subscribe({
      next: (response) => {
        console.log('Rol actualizado:', response);
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Rol actualizado correctamente.' });
      },
      error: (error) => {
        console.error('Error al actualizar el Rol:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el Rol.' });
      }
    });
  }

  showRoleEdit(role: RoleDTO): void {
    const updatedRole: RoleDTO = {
      ...this.initRole(),
      ...role
    };

    this.roleEdit.set(updatedRole);
  } 

  deleteRole(id: number): void {
    this.roleService.deleteRole(id).subscribe({
      next: () => {
        console.log('Rol eliminado');
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Rol eliminado correctamente.' });
      },
      error: (error) => {
        console.error('Error al eliminar el Rol:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo eliminar el Rol.' });
      }
    });
  }


  fetchRoles(): void {
    this.userRoleUnitService.findRolesByApp(this.idApplication).subscribe({
      next: (response) => {
        console.log('Roles recibidos:', response);
        this.role.set(response);
      },
      error: (error) => {
        console.error('Error al obtener roles:', error);
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron obtener los roles.'
        });
      }
    });
  }
}
