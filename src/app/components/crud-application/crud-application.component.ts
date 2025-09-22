import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ApplicationService } from '../../services/application/application.service';
import { MessageService } from 'primeng/api';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { ValidationsUtil } from '../../shared/validators/ValidationsUtil';
import { noSpecialCharactersOnlyValidator, requiredAndNotBlankValidator } from '../../shared/validators/validators';

@Component({
  selector: 'crud-application',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    FormsModule,
    CommonModule,
    DatePickerModule,
    ToggleSwitchModule,
    DropdownModule
  ],
  templateUrl: './crud-application.component.html',
  styleUrl: './crud-application.component.scss'
})
export class CrudApplicationComponent {
  applicationForm!: FormGroup;
  @Output() dataEmitter = new EventEmitter<{ close: boolean; refresh?: boolean }>();
  @Input() application: ApplicationDTO | null = null;



  constructor(
    private fb: FormBuilder,
    private applicationService: ApplicationService,
    private messageService: MessageService,
  ) {
  }

  getErrorMessage(controlName: string) {
    const control = this.applicationForm.get(controlName);
    return control ? ValidationsUtil.getErrorMessage(control) : 'Campo requerido';
  }


  ngOnInit(): void {

    console.log(this.application)
    if (this.application) {
      this.applicationForm = this.fb.group({
        idApplication: [this.application.idApplication],
        nombre: [
          this.application?.nombre || '',
          [Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(100)]
        ],
        descripcion: [
          this.application?.descripcion || '',
          [Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        url: [this.application.url || '',
        [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        urlAlternativo: [this.application.urlAlternativo || '',
        [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        subDominio: [this.application.subDominio || '',
        [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        urlImagen: [this.application.urlImagen || '',
        [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        visiblePublico: [this.application.visiblePublico],
        vistaIconos: [this.application.vistaIconos]
      });
    } else {
      this.applicationForm = this.fb.group({
        nombre: [
          '',
          [Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(100)]
        ],
        descripcion: [
          '',
          [Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        url: ['',
          [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        urlAlternativo: ['',
          [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        subDominio: ['',
          [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        urlImagen: ['',
          [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]
        ],
        visiblePublico: [false],
        vistaIconos: [false]
      });
    }
  }

  goHome(): void {
    this.dataEmitter.emit({ close: true, refresh: false });
    console.log('Navigating to home');
  }


  onNewApplication(): void {
    if (this.applicationForm.invalid) {
      this.applicationForm.markAllAsTouched();
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Campos incompletos',
        detail: 'Por favor, complete los campos obligatorios antes de guardar.'
      });
      return;
    }

    const formValue: ApplicationDTO = this.applicationForm.value;

    if (this.application && formValue.idApplication) {
      this.updateApplication(formValue);
    } else {
      this.createApplication(formValue);
    }
  }

  createApplication(application: ApplicationDTO): void {
    this.applicationService.createApplication(application).subscribe({
      next: (response) => {
        console.log('Aplicación creada:', response);
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Aplicación creada correctamente.' });
        this.applicationForm.reset();
        this.dataEmitter.emit({ close: true, refresh: true });
      },
      error: (error) => {
        console.error('Error al crear aplicación:', error);

        let detail = 'Ya existe una aplicación con el mismo nombre';

        if (error.status === 409 && error.error?.message) {
          detail = error.error.message;
        }

        this.messageService.add({
          key: 'layout-toast',
          severity: 'warn',
          summary: 'Advertencia',
          detail: 'Ya existe una aplicación con el mismo nombre'
        });

      }
    });
  }

  updateApplication(application: ApplicationDTO): void {
    this.applicationService.updateApplication(application.idApplication, application).subscribe({
      next: (response) => {
        console.log('Aplicación actualizada:', response);
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Aplicación actualizada correctamente.' });
        this.applicationForm.reset();
        this.dataEmitter.emit({ close: true, refresh: true });
      },
      error: (error) => {
        console.error('Error al actualizar aplicación:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la aplicación.' });
      }
    });
  }

  onCancelClick(): void {
    this.dataEmitter.emit({ close: true, refresh: false });
    console.log('Cancel button clicked');
  }


  get tituloFormulario(): string {
    if (this.application && this.application.idApplication && this.application.idApplication !== 0) {
      return 'Edición de Aplicación';
    } else {
      return 'Creación de Aplicación';
    }
  }


}
