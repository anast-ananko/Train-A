import { FormGroup, FormControl } from '@angular/forms';
import { passwordMatchValidator } from './passwordMatchValidator';

describe('passwordMatchValidator', () => {
  it('should return null if the passwords match', () => {
    const validator = passwordMatchValidator();
    const control = new FormGroup({
      password: new FormControl('Password123'),
      repeatPassword: new FormControl('Password123'),
    });

    const result = validator(control);

    expect(result).toBeNull();
  });

  it('should return an error if the passwords do not match', () => {
    const validator = passwordMatchValidator();
    const control = new FormGroup({
      password: new FormControl('Password123'),
      repeatPassword: new FormControl('Password456'),
    });

    const result = validator(control);

    expect(result).toEqual({ mismatch: true });
  });

  it('should return null if one or both passwords are missing', () => {
    const validator = passwordMatchValidator();
    const control = new FormGroup({
      password: new FormControl('Password123'),
      repeatPassword: new FormControl(null),
    });

    const result = validator(control);

    expect(result).toBeNull();
  });

  it('should return null if both password fields are empty', () => {
    const validator = passwordMatchValidator();
    const control = new FormGroup({
      password: new FormControl(''),
      repeatPassword: new FormControl(''),
    });

    const result = validator(control);

    expect(result).toBeNull();
  });
});
