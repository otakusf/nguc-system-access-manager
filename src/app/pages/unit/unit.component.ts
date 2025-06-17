import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { UnitService } from '../../services/unit/unit.service';
import { UnitDTO } from '../../declarations/interfaces/DTOs/unit.dto';
import { Router } from '@angular/router';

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
    private router: Router
  ) { }

  ngOnInit(): void {
  this.unitForm = new FormGroup({
    nombre: new FormControl('', Validators.required),
    descripcion: new FormControl('', Validators.required),
    bannerId: new FormControl(''),
    tipoUnidadHerencia: new FormControl(''),
    codigoOpen: new FormControl(null),
    fechaCreacion: new FormControl(new Date()), 
    fechaArranque: new FormControl(new Date()),
    fechaVigencia: new FormControl(new Date()),
    webSite: new FormControl(''),
    idUnidadPadre: new FormControl(null),
    idTypeUnit: new FormControl(null)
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


}




