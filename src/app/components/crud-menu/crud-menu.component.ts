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
import { noSpecialCharactersOnlyValidator, requiredAndNotBlankValidator } from '../../shared/validators/validators';
import { ValidationsUtil } from '../../shared/validators/ValidationsUtil';
import { CategoryDTO } from '../../declarations/interfaces/DTOs/category.dto';
import { SubApplicationService } from '../../services/subApplication/sub-application.service';
import { CategoryService } from '../../services/category/category.service';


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
  @Output() dataEmitter = new EventEmitter<{ close: boolean; refresh?: boolean }>();
  @Input() menu: MenuDTO | null = null;
  @Input() idApplication!: number;
  @Input() idPadre: number | null = null;
  menusDisponibles: MenuDTO[] = [];
  categoriasDisponibles: CategoryDTO[] = [];
  subAplicacionesDisponibles: any[] = [];

  constructor(private fb: FormBuilder,
    private menusService: MenusService,
    private messageService: MessageService,
    private subApplicationService: SubApplicationService,
    private categoryService: CategoryService
  ) { }

  ngOnInit(): void {
    console.log(this.menu);
    if (this.menu) {
      this.menuForm = this.fb.group({
        idMenu: [this.menu.idMenu],
        nombre: [this.menu.nombre,
        Validators.required],
        descripcion: [this.menu.descripcion,
        Validators.required],
        ruta: [this.menu.ruta
        ],
        icono: [this.menu.icono],
        orden: [this.menu.orden, Validators.maxLength(255)],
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
        nombre: ['', [
          Validators.required,
          requiredAndNotBlankValidator,
          noSpecialCharactersOnlyValidator,
          Validators.maxLength(100)
        ]],
        descripcion: ['', [Validators.required, requiredAndNotBlankValidator, noSpecialCharactersOnlyValidator, Validators.maxLength(255)]],
        ruta: [{ value: '', disabled: this.idPadre === null }],
        icono: [''],
        orden: [1, [Validators.min(1)]],
        url: [false, [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]],
        urlExterna: [false, [noSpecialCharactersOnlyValidator, Validators.maxLength(255)]],
        menusVisibles: [true],
        nivel: [1, [Validators.min(1)]],
        idPadre: [this.idPadre ?? null, [Validators.min(1)]],
        idCategory: [null, [Validators.min(1)]],
        idSubApplication: [null, [Validators.min(1)]]
      });
    }

    // cargar menús de la aplicación
    this.menusService.getMenusAndSubMenusByApplication(this.idApplication).subscribe({
      next: (menus: MenuDTO[]) => {
        // this.menusDisponibles = menus;
        this.menusDisponibles = this.flattenMenus(menus);
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los menús disponibles.'
        });
      }
    });

    this.categoryService.getAllCategories().subscribe({
      next: (categorias: CategoryDTO[]) => {
        this.categoriasDisponibles = categorias;
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar las categorías.'
        });
      }
    });

    // Cargar sub aplicaciones
    this.subApplicationService.getAllSubApplications().subscribe({
      next: (subApps: any[]) => {
        this.subAplicacionesDisponibles = subApps;
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar las sub aplicaciones.'
        });
      }
    });
  }


  private flattenMenus(menus: MenuDTO[], level: number = 0): any[] {
    let flat: any[] = [];

    menus.forEach(menu => {
      // flat.push({
      //   idMenu: menu.idMenu,
      //   nombre: `${''.repeat(level)}${menu.nombre}` 
      // });

      flat.push({
        idMenu: menu.idMenu,
        nombre: menu.nombre,
        nivel: level
      });

      if (menu.subMenus && menu.subMenus.length > 0) {
        flat = flat.concat(this.flattenMenus(menu.subMenus, level + 1));
      }
    });

    return flat;
  }


  getErrorMessage(controlName: string) {
    const control = this.menuForm.get(controlName);
    return control ? ValidationsUtil.getErrorMessage(control) : 'Campo requerido';
  }


  goHome() {
    this.dataEmitter.emit({ close: true, refresh: false });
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
          this.dataEmitter.emit({ close: true, refresh: true });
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
          this.dataEmitter.emit({ close: true, refresh: true });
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
    this.dataEmitter.emit({ close: true, refresh: false });
    console.log('Navigating to home');
  }

  get tituloFormulario(): string {
    if (this.menu && this.menu.idMenu && this.menu.idMenu !== 0) {

      return this.menu.idPadre ? 'Edición de Submenú' : 'Edición de Menú';
    } else {
      return this.idPadre ? 'Creación de Submenú' : 'Creación de Menú';
    }
  }


  get esSubMenu(): boolean {
    if (this.menu && this.menu.idMenu && this.menu.idMenu !== 0) {
      return this.menu.idPadre != null;
    }
    return this.idPadre != null;
  }

}
