import {
  AbstractControl,
  FormArray,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';

/**
 * Creates a validator function that checks if the number of non-empty elements in a FormArray
 * is greater than or equal to the specified minimum length.
 * @param minLength - The minimum required number of non-empty elements in the FormArray.
 * @param field - The name of the field within each element of the FormArray
 *                that will be checked for non-emptiness.
 * @returns A validator function that returns an error object if the number of non-empty elements
 *          is less than minLength,
 *          or null if the condition is met.
 */

export function minArrayLengthValidator(
  minLength: number,
  field: string,
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control instanceof FormArray) {
      const formArray = control as FormArray;

      const nonEmptyControls = formArray.controls.filter((ctrl) => {
        const value = ctrl.value?.[field] || '';
        return typeof value === 'string' && value.trim() !== '';
      });

      return nonEmptyControls.length >= minLength
        ? null
        : { minArrayLength: { value: formArray.value } };
    }
    return null;
  };
}
