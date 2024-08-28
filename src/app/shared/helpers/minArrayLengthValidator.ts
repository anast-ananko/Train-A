import {
  AbstractControl,
  FormArray,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';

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
