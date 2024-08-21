import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function minLengthWithoutSpaces(minLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value || '';
    const trimmedValue = value.replace(/\s+/g, '');
    return trimmedValue.length >= minLength ? null : { minLength: true };
  };
}
