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


@Component({
  selector: 'app-unit',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    FormsModule,
    CommonModule,
    DatePickerModule
  ],
  templateUrl: './unit.component.html',
  styleUrl: './unit.component.scss'
})


export class UnitComponent {
  unitForm!: FormGroup;
  @Output() dataEmitter = new EventEmitter<boolean>();

  constructor(
    private unitService: UnitService,
    private messageService: MessageService,
  ) { }

  ngOnInit(): void {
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
        Validators.required,
        requiredAndNotBlankValidator,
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
      idUnidadPadre: new FormControl(null, [onlyNumbersValidator]),
      idTypeUnit: new FormControl(null, [onlyNumbersValidator]),
    });
  }


  createUnit() {
    if (this.unitForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Formulario incompleto',
        detail: 'Por favor, llena los campos requeridos.'
      });
      return;
    }

    const unit: UnitDTO = this.unitForm.value;

    this.unitService.createUnit(unit).subscribe({
      next: (res) => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'success',
          summary: 'Unidad creada',
          detail: 'La unidad fue creada correctamente.'
        });
        this.unitForm.reset({ fechaCreacion: new Date() });
      },
      error: (err) => {
        this.messageService.add({
          key: 'layout-toast',
          severity: 'error',
          summary: 'Error',
          detail: 'Error al crear la unidad.'
        });
        console.error(err);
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




