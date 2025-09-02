import { Component, effect, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { RoleDTO } from '../../declarations/interfaces/DTOs/role.dto';
import { ValidationsUtil } from '../../shared/validators/ValidationsUtil';
import { noSpecialCharactersOnlyValidator, requiredAndNotBlankValidator } from '../../shared/validators/validators';



@Component({
  selector: 'role-form',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    ButtonModule,
    FloatLabelModule,
    InputTextModule,
    CheckboxModule
  ],
  templateUrl: './role-form.component.html',
  styleUrl: './role-form.component.scss'
})
export class RoleFormComponent {
  roleForm!: FormGroup;
  role = input.required<RoleDTO>();
  onConfirm = output<RoleDTO>();
  onCancel = output();
  submitted = false;


  constructor(private readonly fb: FormBuilder) {
    this.roleForm = this.fb.group({
      nombre: ['', [Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(255)]],
    });

    effect(() => {
      this.patch();
    })
  }

  patch() {
    this.roleForm.patchValue({
      nombre: this.role().nombre || '',
      descripcion: this.role().descripcion || ''
    });
  }

  onSubmit() {
    this.submitted = true;
    if (this.roleForm.valid) {
      const formValue = { ...this.roleForm.value };

      const existingId = this.role().idRole;
      if (existingId && existingId > 0) {
        formValue.idRole = existingId;
      } else {
        delete formValue.idRole;
      }

      this.roleForm.reset();
      this.submitted = false;
      this.onConfirm.emit(formValue);
    } else {
      console.log("Formulario inválido");
      this.roleForm.markAllAsTouched();
    }
  }

  onCancelClick() {
    this.roleForm.reset();
    this.submitted = false;
    this.onCancel.emit();
  }

  getErrorMessage(controlName: string) {
    const control = this.roleForm.get(controlName);
    return control ? ValidationsUtil.getErrorMessage(control) : 'Campo requerido';
  }
}


