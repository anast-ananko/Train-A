import { FormControl } from '@angular/forms';
import { minLengthWithoutSpaces } from './minLengthWithoutSpaces';

describe('minLengthWithoutSpaces', () => {
  it('should pass if length without spaces is >= minimum', () => {
    const validator = minLengthWithoutSpaces(5);
    const control = new FormControl('HelloWorld');

    const result = validator(control);

    expect(result).toBeNull();
  });

  it('should pass if length without spaces meets the minimum', () => {
    const validator = minLengthWithoutSpaces(5);
    const control = new FormControl('Hello World');

    const result = validator(control);

    expect(result).toBeNull();
  });

  it('should fail if length without spaces is less than the minimum', () => {
    const validator = minLengthWithoutSpaces(5);
    const control = new FormControl('Hi');

    const result = validator(control);

    expect(result).toEqual({ minLength: true });
  });

  it('should return null for empty string if minLength is 0', () => {
    const validator = minLengthWithoutSpaces(0);
    const control = new FormControl('');

    const result = validator(control);

    expect(result).toBeNull();
  });

  it('should return an error for empty string if minLength is greater than 0', () => {
    const validator = minLengthWithoutSpaces(3);
    const control = new FormControl('');

    const result = validator(control);

    expect(result).toEqual({ minLength: true });
  });

  it('should handle strings with only spaces and return an error', () => {
    const validator = minLengthWithoutSpaces(3);
    const control = new FormControl('   ');

    const result = validator(control);

    expect(result).toEqual({ minLength: true });
  });
});
