import { AbstractControl, ValidationErrors } from '@angular/forms';

export function requiredAndNotBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value === 'string' && value.trim().length === 0) {
    return { requiredAndNotBlank: true };
  }
  return null;
}

export function noSpecialCharactersOnlyValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value === 'string' && /^[^a-zA-Z0-9]+$/.test(value.trim())) {
    return { onlySpecialCharacters: true };
  }
  return null;
}

export function onlyNumbersValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value === 'string' && value.trim() !== '' && !/^\d+$/.test(value.trim())) {
    return { onlyNumbers: true };
  }
  return null;
}


