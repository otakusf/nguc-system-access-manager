import { CommonModule } from '@angular/common';
import { Component, effect, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { MessageService, PrimeIcons } from 'primeng/api';
import { InputNumberModule } from 'primeng/inputnumber';
import { DropdownModule } from 'primeng/dropdown';
import { iconosPrime} from '../../utils/iconos-prime';

@Component({
  selector: 'app-menu-form',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    ButtonModule,
    FloatLabelModule,
    InputTextModule,
    CheckboxModule,
    InputNumberModule,
    DropdownModule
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
  iconosPrime = iconosPrime;


  constructor(
    private readonly fb: FormBuilder,
    private messageService: MessageService
  ) {
    this.menuForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(3)]],
      ruta: [''],
      icono: [''],
      orden: [1],
      requiereUnidad: [false],
      url: [false],
      urlExterna: [false],
      menusVisibles: [false],
      nivel: [1],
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
      orden: this.menu().orden || 1,
      requiereUnidad: this.menu().requiereUnidad || false,
      url: this.menu().url || '',
      urlExterna: this.menu().urlExterna || false,
      menusVisibles: this.menu().menusVisibles ?? false,
      nivel: this.menu().nivel || 1,
      idPadre: this.menu().idPadre || null,
      idCategory: this.menu().idCategory ||  null,
      idApplication: this.menu().idApplication || null,
      idSubApplication: this.menu().idSubApplication || null,
      subMenus: this.menu().subMenus || [],
      Unit: this.menu().Unit || []
    });
  }
  
  // patch() {
  //   const menuData = this.menu();
  
  //   this.menuForm.patchValue({
  //     nombre: menuData.nombre ?? '',
  //     descripcion: menuData.descripcion ?? '',
  //     ruta: menuData.ruta ?? '',
  //     icono: menuData.icono ?? '',
  //     orden: menuData.orden ?? 0,
  //     requiereUnidad: menuData.requiereUnidad ?? false,
  //     url: menuData.url ?? false,
  //     urlExterna: menuData.urlExterna ?? false,
  //     menusVisibles: menuData.menusVisibles ?? false,
  //     nivel: menuData.nivel ?? 0,
  //     idPadre: menuData.idPadre ?? null,
  //     idCategory: menuData.idCategory ?? null,
  //     idApplication: menuData.idApplication ?? 0,
  //     idSubApplication: menuData.idSubApplication ?? null,
  //     subMenus: menuData.subMenus ?? [],
  //     Unit: menuData.Unit ?? []
  //   });
  // }
  



  onSubmit() {
    this.submitted = true;
  
    if (this.menuForm.invalid) {
      this.menuForm.markAllAsTouched();
      return;
    }
  
    let formValue = this.menuForm.value;
  
    // Validaciones lógicas
    const isSubMenu = !!formValue.idPadre && formValue.idPadre !== 0;
  
    if (!isSubMenu) {
      formValue.ruta = '';
      formValue.idPadre = null;
    } else {
      if (!formValue.ruta || formValue.ruta.trim() === '') {
        this.messageService?.add({
          key: 'layout-toast',
          severity: 'warn',
          summary: 'Advertencia',
          detail: 'Un submenú debe tener una ruta.'
        });
        return;
      }
    }
  
    const newMenuInfo: MenuDTO = {
      ...formValue,
      idMenu: this.menu()?.idMenu || 0,
      idCategory: formValue.idCategory || null,
      idSubApplication: formValue.idSubApplication || null,
      subMenus: formValue.subMenus || [],
      Unit: formValue.Unit || []
    };
  
    this.menuForm.reset();
    this.submitted = false;
    this.onConfirm.emit(newMenuInfo);
  }
  

    onCancelClick() {
      this.menuForm.reset();
      this.submitted = false;
      this.onCancel.emit();
    }


  
    
  }


