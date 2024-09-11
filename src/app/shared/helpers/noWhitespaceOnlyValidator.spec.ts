import { FormControl } from '@angular/forms';
import { noWhitespaceOnlyValidator } from './noWhitespaceOnlyValidator';

describe('noWhitespaceOnlyValidator', () => {
  it('should return null for a non-whitespace string', () => {
    const validator = noWhitespaceOnlyValidator();
    const control = new FormControl('Valid input');

    const result = validator(control);

    expect(result).toBeNull();
  });

  it('should return an error for a string containing only spaces', () => {
    const validator = noWhitespaceOnlyValidator();
    const control = new FormControl('   ');

    const result = validator(control);

    expect(result).toEqual({ whitespaceOnly: true });
  });

  it('should return an error for an empty string', () => {
    const validator = noWhitespaceOnlyValidator();
    const control = new FormControl('');

    const result = validator(control);

    expect(result).toEqual({ whitespaceOnly: true });
  });

  it('should return null for a string with leading or trailing spaces and valid content', () => {
    const validator = noWhitespaceOnlyValidator();
    const control = new FormControl('  valid  ');

    const result = validator(control);

    expect(result).toBeNull();
  });
});
