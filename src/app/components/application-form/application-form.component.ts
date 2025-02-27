import { Component, effect, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { ApplicationDTO } from '../../declarations/interfaces/DTOs/application.dto';
import { CheckboxModule } from 'primeng/checkbox';


@Component({
  selector: 'application-form',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    ButtonModule,
    FloatLabelModule,
    InputTextModule,
    CheckboxModule
  ],
  templateUrl: './application-form.component.html',
  styleUrl: './application-form.component.scss'
})

export class ApplicationFormComponent {
  applicationForm: FormGroup; 
  application = input.required<ApplicationDTO>();
  onConfirm = output<ApplicationDTO>();
  onCancel = output();
  submitted = false;

  constructor(private readonly fb: FormBuilder) {
    this.applicationForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(3)]],
      url: [''], 
      urlAlternativo: [''],  
      subDominio: [''],  
      urlImagen: [''],
      visiblePublico: [false], 
      vistaIconos: [false] 
    });
  }

  // ngOnInit(): void {
  //   if (this.application) {
  //     this.applicationForm.patchValue({
  //       nombre: this.application().nombre,
  //       descripcion: this.application().descripcion,
  //       url: this.application().url,
  //       urlAlternativo: this.application().urlAlternativo,
  //       subDominio: this.application().subDominio,
  //       urlImagen: this.application().urlImagen,
  //       visiblePublico: this.application().visiblePublico,
  //       vistaIconos: this.application().vistaIconos
  //     });
  //   }
  // }

  ngOnInit(): void {
    if (this.application) {
      this.applicationForm.patchValue({
        nombre: this.application().nombre || '',
        descripcion: this.application().descripcion || '',
        url: this.application().url || '',
        urlAlternativo: this.application().urlAlternativo || '',
        subDominio: this.application().subDominio || '',
        urlImagen: this.application().urlImagen || '',
        visiblePublico: this.application().visiblePublico ?? false,
        vistaIconos: this.application().vistaIconos ?? false
      });
    }
  }

  onSubmit() {
    this.submitted = true;
    if (this.applicationForm.valid) {
      let newApplicationInfo: ApplicationDTO = {
        ...this.applicationForm.value,
        idApplication: this.application().idApplication 
      };

      this.applicationForm.reset();
      this.submitted = false; 
      this.onConfirm.emit(newApplicationInfo);
    } else {
      console.log("Formulario inválido");
      this.applicationForm.markAllAsTouched();
    }
  }

  onCancelClick() {
    this.applicationForm.reset();
    this.submitted = false;
    this.onCancel.emit();
  }
}


