import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { UnitService } from '../../services/unit/unit.service';
import { UnitDTO } from '../../declarations/interfaces/DTOs/unit.dto';
import { noSpecialCharactersOnlyValidator, onlyNumbersValidator, requiredAndNotBlankValidator } from '../../shared/validators/validators';
import { ValidationsUtil } from '../../shared/validators/ValidationsUtil';
import { DropdownModule } from 'primeng/dropdown';
import { TypeUnitService } from '../../services/typeUnit/type-unit.service';


@Component({
  selector: 'app-unit',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    FormsModule,
    CommonModule,
    DatePickerModule,
    DropdownModule
  ],
  templateUrl: './unit.component.html',
  styleUrl: './unit.component.scss'
})


export class UnitComponent {
  unitForm!: FormGroup;
  @Output() dataEmitter = new EventEmitter<boolean>();
  unidadesDisponibles: any[] = [];
  typeUnitsDisponibles: any[] = [];
  loadingInfo = false;

  constructor(
    private unitService: UnitService,
    private messageService: MessageService,
    private typeUnitService: TypeUnitService
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.loadUnits();
    this.loadTypeUnits();
  }

  private initForm(): void {
    this.unitForm = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        requiredAndNotBlankValidator,
        noSpecialCharactersOnlyValidator,
        Validators.maxLength(100)
      ]),
      descripcion: new FormControl('', [
        Validators.required,
        requiredAndNotBlankValidator,
        noSpecialCharactersOnlyValidator,
        Validators.maxLength(255)
      ]),
      bannerId: new FormControl('', [
        noSpecialCharactersOnlyValidator,
        Validators.maxLength(100)
      ]),
      tipoUnidadHerencia: new FormControl('', [
        noSpecialCharactersOnlyValidator,
        Validators.maxLength(100)
      ]),
      codigoOpen: new FormControl(null, [onlyNumbersValidator]),
      fechaCreacion: new FormControl(new Date()),
      fechaArranque: new FormControl(new Date()),
      fechaVigencia: new FormControl(new Date()),
      webSite: new FormControl('', [
        noSpecialCharactersOnlyValidator,
        Validators.maxLength(255)
      ]),
      idUnidadPadre: new FormControl(null, [
        Validators.required,
        onlyNumbersValidator
      ]),

      idTypeUnit: new FormControl(null, [
        Validators.required,
        onlyNumbersValidator
      ]),
    });
  }

  private loadUnits(): void {
    this.unitService.getAllUnits().subscribe({
      next: (units) => {
        this.unidadesDisponibles = this.flattenUnits(units);
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar las unidades.'
        });
      }
    });
  }

  private loadTypeUnits(): void {
    this.typeUnitService.getAllTypeUnits().subscribe({
      next: (types) => {
        this.typeUnitsDisponibles = types;
      },
      error: () => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los tipos de unidad.'
        });
      }
    });
  }


  private flattenUnits(units: any[], level: number = 0): any[] {
    let flat: any[] = [];
    units.forEach(u => {
      flat.push({
        idUnit: u.idUnit,
        nombre: u.nombre,
        nivel: level
      });

      if (u.subUnidades && u.subUnidades.length > 0) {
        flat = flat.concat(this.flattenUnits(u.subUnidades, level + 1));
      }
    });
    return flat;

  }

  createUnit() {
  if (this.unitForm.invalid) {
    this.unitForm.markAllAsTouched();

    this.messageService.add({
      key: 'layout-toast',
      severity: 'warn',
      summary: 'Formulario incompleto',
      detail: 'Por favor, complete los campos requeridos y obligatorios.'
    });
    return;
  }

  const unit: UnitDTO = this.unitForm.value;
  this.loadingInfo = true;

  this.unitService.createUnit(unit).subscribe({
    next: (res) => {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'success',
        summary: 'Unidad creada',
        detail: 'La unidad fue creada correctamente.'
      });


      this.unitForm.reset({ fechaCreacion: new Date() });
      this.loadingInfo = false;
    },
    error: (err) => {
      this.messageService.add({
        key: 'layout-toast',
        severity: 'error',
        summary: 'Error',
        detail: 'Error al crear la unidad.'
      });
      console.error(err);
      this.loadingInfo = false;
    }
  });
}


  goHome(): void {
    this.dataEmitter.emit(false);
  }

  getErrorMessage(controlName: string) {
    const control = this.unitForm.get(controlName);
    return control ? ValidationsUtil.getErrorMessage(control) : 'Campo requerido';
  }
}




