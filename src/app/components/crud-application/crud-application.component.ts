import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, NgModel, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ApplicationService } from '../../services/application/application.service';
import { MessageService } from 'primeng/api';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';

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
  @Output() dataEmitter = new EventEmitter<boolean>();
  @Input() application: ApplicationDTO | null = null;

  constructor(
    private fb: FormBuilder,
    private applicationService: ApplicationService,
    private messageService: MessageService,
  ) {
  }

  ngOnInit(): void {

    console.log(this.application)
    if(this.application){
      this.applicationForm = this.fb.group({
        idApplication: [this.application.idApplication],
        nombre: [this.application.nombre, Validators.required],
        descripcion: [this.application.descripcion, Validators.required],
        url: [this.application.url],
        urlAlternativo: [this.application.urlAlternativo],
        subDominio: [this.application.subDominio],
        urlImagen: [this.application.urlImagen],
        visiblePublico: [this.application.visiblePublico],
        vistaIconos: [this.application.vistaIconos]
      });
    }else{
        this.applicationForm = this.fb.group({
        nombre: ['', Validators.required],
        descripcion: ['', Validators.required],
        url: [''],
        urlAlternativo: [''],
        subDominio: [''],
        urlImagen: [''],
        visiblePublico: [false],
        vistaIconos: [false]
      });
    }
  }

  goHome(): void {
   this.dataEmitter.emit(false);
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
      this.dataEmitter.emit(false);
      },
      error: (error) => {
        console.error('Error al crear aplicación:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo crear la aplicación.' });
      }
    });
  }

  updateApplication(application: ApplicationDTO): void {
    this.applicationService.updateApplication(application.idApplication, application).subscribe({
      next: (response) => {
        console.log('Aplicación actualizada:', response);
        this.messageService.add({ key: 'layout-toast', severity: 'success', summary: 'Éxito', detail: 'Aplicación actualizada correctamente.' });
        this.applicationForm.reset();
      this.dataEmitter.emit(false);
      },
      error: (error) => {
        console.error('Error al actualizar aplicación:', error);
        this.messageService.add({ key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la aplicación.' });
      }
    });
  }

  onCancelClick(): void {
  this.dataEmitter.emit(false);
  console.log('Cancel button clicked');
}



}
