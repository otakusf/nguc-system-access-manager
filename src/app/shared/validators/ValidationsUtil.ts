import { AbstractControl} from "@angular/forms";
interface ValidationMessages {
  [key: string]: ((params?: any) => string) | string;
}
export class ValidationsUtil {

  static validationMessages: ValidationMessages = {
    required: 'El campo es requerido',
    minlength: (params: any) => `El campo debe tener mínimo ${params.requiredLength} caracteres`,
    maxlength: (params: any) => `El campo debe tener máximo ${params.requiredLength} caracteres`,
    min: (params: any) => `El valor mínimo permitido es ${params.min}`,
    max: (params: any) => `El valor máximo permitido es ${params.max}`,
    nonNumeric: 'Solo debe ingresar números',
    emptyString: 'No se aceptan cadenas vacías',
    arrayMinLength: (params: any) => `La cantidad mínima es de ${params.requiredLength} elementos, pero tiene ${params.actualLength}`,
    arrayMaxLength: (params: any) => `La cantidad máxima es de ${params.requiredLength} elementos, pero tiene ${params.actualLength}`,
    isEcIndentification: 'La cédula ingresada no es válida',
    invalidEmail: 'El correo electrónico no es válido',
    rangeDates:'Rango de fechas no válido',
    minWord: (params: any) => `El campo debe tener mínimo ${params.requiredLength} palabras`,
    maxWord: (params: any) => `El campo debe tener máximo ${params.requiredLength} palabras`,
    onlySpecialCharacters: 'El campo solo debe contener caracteres especiales',
    requiredAndNotBlank: 'No puede estar en blanco',
    noSpecialCharactersOnly: 'El campo no debe contener solo caracteres especiales',
    onlyNumbers: 'El campo solo debe contener números',
    

    // Agrega otros mensajes de validación según sea necesario
  };
  static getErrorMessage(control: AbstractControl): string {
    if (control.errors) {
      for (const errorKey in control.errors) {
        if (control.errors.hasOwnProperty(errorKey)) {
          const errorValue = control.errors[errorKey];
          const validationMessage = this.validationMessages[errorKey];
          if (typeof validationMessage === 'function') {
            return validationMessage(errorValue);
          } else if (typeof validationMessage === 'string') {
            return validationMessage;
          }
        }
      }
    }
    return '';
  }



}