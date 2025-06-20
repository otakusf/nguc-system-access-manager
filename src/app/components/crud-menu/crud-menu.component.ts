import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { iconosPrime } from '../../utils/iconos-prime';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DropdownModule } from 'primeng/dropdown';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';


@Component({
  selector: 'crud-menu',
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
  templateUrl: './crud-menu.component.html',
  styleUrl: './crud-menu.component.scss'
})
export class CrudMenuComponent {
  menuForm!: FormGroup;
  iconosPrime = iconosPrime;
  @Output() dataEmitter = new EventEmitter<boolean>();
  @Input() menu: MenuDTO | null = null;

   
  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    console.log(this.menu);
    if (this.menu) {
      this.menuForm = this.fb.group({
        idMenu: [this.menu.idMenu],
        nombre: [this.menu.nombre, Validators.required],
        descripcion: [this.menu.descripcion, Validators.required],
        ruta: [this.menu.ruta],
        icono: [this.menu.icono],
        orden: [this.menu.orden],
        url: [this.menu.url],
        urlExterna: [this.menu.urlExterna],
        menusVisibles: [this.menu.menusVisibles],
        nivel: [this.menu.nivel],
        idPadre: [this.menu.idPadre],
        idCategory: [this.menu.idCategory],
        idSubApplication: [this.menu.idSubApplication]
      });
    } else {
      
    this.menuForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      ruta: [''],
      icono: [''],
      orden: [0],
      url: [false],
      urlExterna: [false],
      menusVisibles: [true],
      nivel: [0],
      idPadre: [null],
      idCategory: [null],
      idSubApplication: [null]
    });
    }
  }

  goHome() {
this.dataEmitter.emit(false);
    console.log('Navigating to home');
  }

  onNewMenu() {
    
  }

  createMenu() {
    if (this.menuForm.invalid) {
      console.warn('Formulario incompleto');
      return;
    }

    const menuData = this.menuForm.value;
    console.log('Creating menu with data:', menuData);

  }

  onCancelClick() {
    console.log('Cancel button clicked');
  }

}
