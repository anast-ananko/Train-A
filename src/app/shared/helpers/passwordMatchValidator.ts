import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validator function that checks if the password and repeatPassword fields have matching values.
 * @returns {ValidatorFn} A validator function that returns an error object with `mismatch: true`
 *                        if the passwords do not match, or `null` if they match.
 */

export function passwordMatchValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password')?.value;
    const repeatPassword = control.get('repeatPassword')?.value;

    return password && repeatPassword && password !== repeatPassword
      ? { mismatch: true }
      : null;
  };
}
