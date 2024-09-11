import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validator function that checks if the length of the control's
 * value (excluding spaces) is greater than or equal to the specified minimum length.
 * @param {number} minLength - The minimum length required after spaces are removed.
 * @returns {ValidatorFn} A validator function that returns an error object with
 *                        `minLength: true` if the validation fails, or `null` if it passes.
 */

export function minLengthWithoutSpaces(minLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value || '';
    const trimmedValue = value.replace(/\s+/g, '');
    return trimmedValue.length >= minLength ? null : { minLength: true };
  };
}
