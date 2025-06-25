import { Component, Input } from '@angular/core';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { PanelModule } from 'primeng/panel';
import { ApplicationService } from '../../services/application/application.service';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'user-role-unit',
  imports: [
    PanelModule
  ],
  templateUrl: './user-role-unit.component.html',
  styleUrl: './user-role-unit.component.scss'
})
export class UserRoleUnitComponent {
  applicationInfo?: ApplicationDTO;
  @Input() idApplication?: number;

  constructor(

    private applicationService: ApplicationService,
    private roleService: ActivatedRoute,
    private messageService: MessageService,
  ) { }


  ngOnInit(): void {
  if (this.idApplication != null) {
    this.loadApplicationInfo(this.idApplication);
  }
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
