import { AbstractControl, FormGroup } from '@angular/forms';

function getControlName(control: AbstractControl): string | null {
  const formGroup = control.parent as FormGroup;
  if (!formGroup || !formGroup.controls) return null;
  return (
    Object.keys(formGroup.controls).find(
      (name) => control === formGroup.controls[name],
    ) || null
  );
}

export function focusElement(
  selectorOrControl: string | AbstractControl,
  index = 0,
): void {
  let controlElement: Element | null = null;

  if (typeof selectorOrControl === 'string') {
    controlElement = document.querySelectorAll(selectorOrControl)[index];
  } else if (selectorOrControl instanceof AbstractControl) {
    const controlName = getControlName(selectorOrControl);
    if (controlName) {
      controlElement = document.querySelector(
        `[formcontrolname="${controlName}"]`,
      );
    }
  }

  if (controlElement) {
    const inputElements = controlElement.querySelectorAll('input');
    for (let i = 0; i < inputElements.length; i++) {
      const inputElement = inputElements[i];
      if (inputElement.offsetParent !== null) {
        inputElement.focus();
        break;
      }
    }
  }
}
