import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function noWhitespaceOnlyValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value || '';
    const isWhitespaceOnly = value.trim().length === 0;
    return isWhitespaceOnly ? { whitespaceOnly: true } : null;
  };
}
