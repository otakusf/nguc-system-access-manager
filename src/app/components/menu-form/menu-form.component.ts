import { CommonModule } from '@angular/common';
import { Component, effect, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { MenuDTO } from '../../declarations/dto/MenuDTO';




@Component({
  selector: 'app-menu-form',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    ButtonModule,
    FloatLabelModule,
    InputTextModule,
    CheckboxModule
  ],
  templateUrl: './menu-form.component.html',
  styleUrl: './menu-form.component.scss'
})
export class MenuFormComponent {
  menuForm!: FormGroup;
  menu = input.required<MenuDTO>();
  onConfirm = output<MenuDTO>();
  onCancel = output();
  submitted = false;


  constructor (private readonly fb: FormBuilder) {
    this.menuForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(3)]],
      url: [''],
      urlAlternativo: [''],
      subDominio: [''],
      urlImagen: [''],
      visiblePublico: [false],
      vistaIconos: [false]
    });

    effect(() => {
      this.patch();
    });
  }

  patch() {
    this.menuForm.patchValue({
      nombre: this.menu().nombre || '',
      descripcion: this.menu().descripcion || '',
      ruta : this.menu().ruta || '',
      icono: this.menu().icono || '',
      orden: this.menu().orden || 0,
      requiereUnidad: this.menu().requiereUnidad || false,
      url: this.menu().url || '',
      urlExterna: this.menu().urlExterna || false,
      menusVisibles: this.menu().menusVisibles ?? false,
      nivel : this.menu().nivel || 0,
      idPadre: this.menu().idPadre || 0,
    });
  }

  onSubmit() {
    this.submitted = true;
    if (this.menuForm.invalid) {
      let newMenuInfo: MenuDTO = {
        ...this.menuForm.value,
        idMenu: this.menu().idMenu
      };
      
      this.menuForm.reset();
      this.submitted = false;
      this.onConfirm.emit(newMenuInfo);
    } else {
      console.log('Formulario inválido');
      this.menuForm.markAllAsTouched();
  }
}

  onCancelClick() {
    this.menuForm.reset();
    this.submitted = false;
    this.onCancel.emit();
  }
}

