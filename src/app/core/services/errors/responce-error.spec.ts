import {
  ResponseError,
  handleError,
  serializeError,
  printError,
  ResponseErrorProperties,
} from './responce-error';

const expectedInternalErrorProp: ResponseErrorProperties = {
  name: 'Internal error',
  message: 'Internal error, more details in the console',
  statusCode: -1,
};

const expectedTestErrorProp: ResponseErrorProperties = {
  name: 'TestError',
  message: 'Test message',
  statusCode: 400,
};

describe('ResponseError', () => {
  it('should create an instance of ResponseError with correct properties', () => {
    const error = new ResponseError(
      'Test message',
      'TestError',
      400,
      'Test stack',
    );
    expect(error).toBeInstanceOf(ResponseError);
    expect(error.message).toBe('Test message');
    expect(error.name).toBe('TestError');
    expect(error.statusCode).toBe(400);
    expect(error.stack).toBe('Test stack');
  });

  it('should serialize the ResponseError correctly', () => {
    const error = new ResponseError('Test message', 'TestError', 400);
    const serialized = error.serialize();
    expect(serialized).toEqual(expectedTestErrorProp);
  });
});

describe('handleError', () => {
  it('should return the same ResponseError instance', () => {
    const error = new ResponseError('Test message', 'TestError', 400);
    const handledError = handleError(error);
    expect(handledError).toBe(error);
  });

  it('should return a new ResponseError for generic Error instance', () => {
    const genericError = new Error('Generic error');
    const handledError = handleError(genericError) as ResponseError;
    expect(handledError).toBeInstanceOf(ResponseError);
    expect(handledError.message).toBe('Generic error');
    expect(handledError.name).toBe('Error');
    expect(handledError.statusCode).toBe(0);
    expect(handledError.stack).toBe(genericError.stack);
  });

  it('should return a new ResponseError for string error', () => {
    const handledError = handleError('String error') as ResponseError;
    expect(handledError).toBeInstanceOf(ResponseError);
    expect(handledError.message).toBe('String error');
    expect(handledError.name).toBe('Error');
    expect(handledError.statusCode).toBe(0);
    expect(handledError.stack).toBeUndefined();
  });

  it('should return undefined for AbortError', () => {
    const abortError = new Error('Abort error');
    abortError.name = 'AbortError';
    const handledError = handleError(abortError);
    expect(handledError).toBeUndefined();
  });

  it('should return the original object for non-error inputs', () => {
    const input = { foo: 'bar' };
    const handledError = handleError(input);
    expect(handledError).toBe(input);
  });
});

describe('serializeError', () => {
  it('should serialize a ResponseError', () => {
    const error = new ResponseError('Test message', 'TestError', 400);
    const serialized = serializeError(error);
    expect(serialized).toEqual(expectedTestErrorProp);
  });

  it('should return a default serialization for non-ResponseError inputs', () => {
    const serialized = serializeError('Some other error');
    expect(serialized).toEqual(expectedInternalErrorProp);
  });
});

describe('printError', () => {
  it('should log the error to console and return serialized error', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    const error = new ResponseError('Test message', 'TestError', 400);

    const result = printError(error, 'Custom Message');
    expect(result).toEqual(expectedTestErrorProp);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Custom Message #400: Test message',
    );

    consoleErrorSpy.mockRestore();
  });

  it('should handle non-ResponseError and print default message', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    const result = printError('Some error');
    expect(result).toEqual(expectedInternalErrorProp);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error: Internal error, more details in the console',
    );
    consoleErrorSpy.mockRestore();
  });
});
