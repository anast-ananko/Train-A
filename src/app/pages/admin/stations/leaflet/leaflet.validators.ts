import { AbstractControl, ValidationErrors } from '@angular/forms';

export const latitudeValidator = (
  control: AbstractControl,
): ValidationErrors | null => {
  const { value } = control;
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const latitude = parseFloat(value);
  if (Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
    return {
      invalidLatitude: 'The latitude value must be between\n-90 and 90',
    };
  }
  return null;
};

export const longitudeValidator = (
  control: AbstractControl,
): ValidationErrors | null => {
  const { value } = control;
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const longitude = parseFloat(value);
  if (Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
    return {
      invalidLongitude: 'The longitude value must be between\n-180 and 180',
    };
  }
  return null;
};
