import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validator function that checks if the control's value consists
 * only of whitespace characters.
 * @returns {ValidatorFn} A validator function that returns an error
 *                        object with `whitespaceOnly: true` if the value
 *                        contains only whitespace, or `null` if the value is valid.
 */

export function noWhitespaceOnlyValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value || '';
    const isWhitespaceOnly = value.trim().length === 0;
    return isWhitespaceOnly ? { whitespaceOnly: true } : null;
  };
}
