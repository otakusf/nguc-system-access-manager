import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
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
import { DropdownModule } from 'primeng/dropdown';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { UserDTO } from '../../declarations/interfaces/DTOs/user.dto';
import { UserRoleUnitService } from '../../services/user-role-unit/user-role-unit.service';
import { MessageService } from 'primeng/api';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';
import { RoleService } from '../../services/role/role.service';
import { PanelModule } from 'primeng/panel';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'user-role',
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
    DropdownModule,
    PanelModule
],
  templateUrl: './user-role.component.html',
  styleUrl: './user-role.component.scss'
})
export class UserRoleComponent {
  user = signal<UserDTO[]>([]);

  @Output() dataEmitter = new EventEmitter<boolean>();
  @Input() idApplication!: number;
  @Input() idRole!: number;
  roleInfo?: RoleDTO;

  constructor(
    private userRoleUnitService: UserRoleUnitService,
    private messageService: MessageService,
    private roleService: RoleService,
    private authService: AuthService // Assuming AuthService is imported and used for authentication checks
  ) { }


  goHome(): void {
    this.dataEmitter.emit(false);
  }

  ngOnInit(): void {
    if (!this.idApplication || !this.idRole) {
      console.warn('idApplication o idRole no proporcionados.');
      return;
    }
    this.fetchUsersByAppAndRole();
    this.loadRoleInfo(this.idRole);
  }


  fetchUsersByAppAndRole(): void {

    

    this.userRoleUnitService.getEmailsByApplicationAndRole(this.idApplication, this.idRole).subscribe({
      next: (correos) => {
        if (!correos || correos.length === 0) {
          this.messageService.add({
            key: 'layout-toast', severity: 'warn', summary: 'Sin correos', detail: 'No existen correos asignados a este rol.'
          });
          this.user.set([]);
        } else {
          this.user.set(correos.map(email => ({ email } as UserDTO)));
          this.messageService.add({
            key: 'layout-toast', severity: 'success', summary: 'Correos cargados', detail: `Se encontraron ${correos.length} correo(s).`
          });
        }
      },
      error: (error) => {
        console.error('Error al obtener correos:', error);
        this.messageService.add({
          key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'Error al obtener correos asignados.'
        });
      }
    });
  }

  loadRoleInfo(id: number): void {
    this.roleService.getRoleById(id).subscribe({
      next: (role) => {
        this.roleInfo = role;
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo obtener la información del rol.'
        });
      }
    });
  }


}
