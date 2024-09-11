import { FormArray, FormControl } from '@angular/forms';
import { minArrayLengthValidator } from './minArrayLengthValidator';

describe('minArrayLengthValidator', () => {
  it('should return null if the FormArray has enough non-empty elements', () => {
    const validator = minArrayLengthValidator(2, 'name');
    const formArray = new FormArray([
      new FormControl({ name: 'John' }),
      new FormControl({ name: 'Doe' }),
    ]);

    const result = validator(formArray);

    expect(result).toBeNull();
  });

  it('should return an error if the FormArray has not enough non-empty elements', () => {
    const validator = minArrayLengthValidator(3, 'name');
    const formArray = new FormArray([
      new FormControl({ name: 'John' }),
      new FormControl({ name: '' }),
    ]);

    const result = validator(formArray);

    expect(result).toEqual({ minArrayLength: { value: formArray.value } });
  });

  it('should handle cases where field does not exist', () => {
    const validator = minArrayLengthValidator(1, 'name');
    const formArray = new FormArray([new FormControl({ otherField: 'Value' })]);

    const result = validator(formArray);

    expect(result).toEqual({ minArrayLength: { value: formArray.value } });
  });

  it('should return null if the control is not a FormArray', () => {
    const validator = minArrayLengthValidator(1, 'name');
    const result = validator(new FormControl({ name: 'Test' }));

    expect(result).toBeNull();
  });
});
