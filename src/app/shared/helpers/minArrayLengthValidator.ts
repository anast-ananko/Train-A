import {
  AbstractControl,
  FormArray,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';

export function minArrayLengthValidator(minLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control instanceof FormArray) {
      const formArray = control as FormArray;
      const nonEmptyCarriages = formArray.controls.filter(
        (ctrl) => ctrl.value.carriage.trim() !== '',
      );
      return nonEmptyCarriages.length >= minLength
        ? null
        : { minArrayLength: { value: formArray.value } };
    }
    return null;
  };
}
