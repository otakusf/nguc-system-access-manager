import { CommonModule } from '@angular/common';
import { Component, effect, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';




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


  constructor(private readonly fb: FormBuilder) {
    this.menuForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(3)]],
      ruta: [''],
      icono: [''],
      orden: [0],
      requiereUnidad: [false],
      url: [false],
      urlExterna: [false],
      menusVisibles: [false],
      nivel: [0],
      idPadre: [null],
      idCategory: [null],
      idApplication: [0, [Validators.required]],
      idSubApplication: [null],
      subMenus: [[]],
      Unit: [[]]
    });

    effect(() => {
      this.patch();
    });
  }

  patch() {
    this.menuForm.patchValue({
      nombre: this.menu().nombre || '',
      descripcion: this.menu().descripcion || '',
      ruta: this.menu().ruta || '',
      icono: this.menu().icono || '',
      orden: this.menu().orden || 0,
      requiereUnidad: this.menu().requiereUnidad || false,
      url: this.menu().url || '',
      urlExterna: this.menu().urlExterna || false,
      menusVisibles: this.menu().menusVisibles ?? false,
      nivel: this.menu().nivel || 0,
      idPadre: this.menu().idPadre || 0,
      idCategory: this.menu().idCategory || 0,
      idApplication: this.menu().idApplication || 0,
      idSubApplication: this.menu().idSubApplication || 0,
      subMenus: this.menu().subMenus || [],
      Unit: this.menu().Unit || []
    });
  }

  //   onSubmit() {
  //     this.submitted = true;
  //     if (this.menuForm.invalid) {
  //       let newMenuInfo: MenuDTO = {
  //         ...this.menuForm.value,
  //         idMenu: this.menu().idMenu
  //       };

  //       this.menuForm.reset();
  //       this.submitted = false;
  //       this.onConfirm.emit(newMenuInfo);
  //     } else {
  //       console.log('Formulario inválido');
  //       this.menuForm.markAllAsTouched();
  //   }
  // }
  onSubmit() {
    if (this.menuForm.valid) {  // Cambiado de `invalid` a `valid`
      let newMenuInfo: MenuDTO = {
        ...this.menuForm.value,
        idMenu: this.menu()?.idMenu || 0,  // Asegurar que tenga un valor
        idPadre: this.menuForm.value.idPadre || null,  // Manejar idPadre correctamente
        idCategory: this.menuForm.value.idCategory || null, // Opcionales deben ser nulos
        idSubApplication: this.menuForm.value.idSubApplication || null,
        subMenus: this.menuForm.value.subMenus || [],
        Unit: this.menuForm.value.Unit || []
      };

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


