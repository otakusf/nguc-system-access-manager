import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { iconosPrime } from '../../utils/iconos-prime';
import { iconosMaterial } from '../../utils/iconos-material';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DropdownModule } from 'primeng/dropdown';
import { MenuDTO } from '../../declarations/interfaces/DTOs/menu.dto';
import { MenusService } from '../../services/menus.service';
import { MessageService } from 'primeng/api';
import { noSpecialCharactersOnlyValidator, onlyNumbersValidator, requiredAndNotBlankValidator } from '../../shared/validators/validators';
import { ValidationsUtil } from '../../shared/validators/ValidationsUtil';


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
  iconosCombinados = [...iconosPrime, ...iconosMaterial];
  @Output() dataEmitter = new EventEmitter<boolean>();
  @Input() menu: MenuDTO | null = null;
  @Input() idApplication!: number;
  @Input() idPadre: number | null = null;



  constructor(private fb: FormBuilder,
    private menusService: MenusService,
    private messageService: MessageService,


  ) { }

  ngOnInit(): void {
    console.log(this.menu);
    if (this.menu) {
      this.menuForm = this.fb.group({
        idMenu: [this.menu.idMenu],
        nombre: [this.menu.nombre,
        Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(100)],
        descripcion: [this.menu.descripcion,
        Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        ruta: [this.menu.ruta, noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        icono: [this.menu.icono, noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        orden: [this.menu.orden, onlyNumbersValidator, Validators.maxLength(255)],
        url: [this.menu.url, noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        urlExterna: [this.menu.urlExterna, noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        menusVisibles: [this.menu.menusVisibles, noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        nivel: [this.menu.nivel, onlyNumbersValidator, Validators.maxLength(255)],
        idPadre: [this.menu.idPadre, onlyNumbersValidator, Validators.maxLength(255)],
        idCategory: [this.menu.idCategory, onlyNumbersValidator, Validators.maxLength(255)],
        idSubApplication: [this.menu.idSubApplication, onlyNumbersValidator, Validators.maxLength(255)]
      });
    } else {

      this.menuForm = this.fb.group({
        nombre: ['',
          Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(100)],
        descripcion: ['', Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        ruta: [{ value: '', disabled: this.idPadre === null }, noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        icono: ['', noSpecialCharactersOnlyValidator, Validators.maxLength(255)],
        orden: [1, onlyNumbersValidator, Validators.maxLength(255)],
        url: [false],
        urlExterna: [false],
        menusVisibles: [true],
        nivel: [1, onlyNumbersValidator, Validators.maxLength(255)],
        idPadre: [this.idPadre ?? null, onlyNumbersValidator, Validators.maxLength(255)],
        idCategory: [null, onlyNumbersValidator, Validators.maxLength(255)],
        idSubApplication: [null, onlyNumbersValidator, Validators.maxLength(255)]
      });
    }
  }


  getErrorMessage(controlName: string) {
    const control = this.menuForm.get(controlName);
    return control ? ValidationsUtil.getErrorMessage(control) : 'Campo requerido';
  }


  goHome() {
    this.dataEmitter.emit(false);
    console.log('Navigating to home');
  }

  onNewMenu(): void {
    if (this.menuForm.invalid) {
      this.menuForm.markAllAsTouched();
      this.messageService.add({
        key: 'layout-toast',
        severity: 'warn',
        summary: 'Formulario incompleto',
        detail: 'Complete todos los campos obligatorios.'
      });
      return;
    }

    const menuData: any = {

      ...this.menuForm.value,
      idApplication: this.idApplication,
    };

    if (menuData.idMenu === 0) {
      delete menuData.idMenu;
    }

    console.log('Valor del campo descripción:', this.menuForm.get('descripcion')?.value);
    if (this.menu && this.menu.idMenu) {
      this.menusService.updateMenu(this.menu.idMenu, menuData).subscribe({
        next: () => {
          this.messageService.add({
            key: 'layout-toast', severity: 'success', summary: 'Menú actualizado', detail: 'El menú fue actualizado correctamente.'
          });
          this.dataEmitter.emit(false);
        },
        error: () => {
          this.messageService.add({
            key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el menú.'
          });
        }
      });
    } else {
      console.log("Creando menú con datos:", menuData);
      this.menusService.createMenu(menuData).subscribe({
        next: () => {
          this.messageService.add({
            key: 'layout-toast', severity: 'success', summary: 'Menú creado', detail: 'El menú fue creado correctamente.'
          });
          this.dataEmitter.emit(false);
          this.menuForm.reset();
        },
        error: () => {
          this.messageService.add({
            key: 'layout-toast', severity: 'error', summary: 'Error', detail: 'No se pudo crear el menú.'
          });
        }
      });
    }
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
    this.dataEmitter.emit(false);
    console.log('Navigating to home');
  }



}
