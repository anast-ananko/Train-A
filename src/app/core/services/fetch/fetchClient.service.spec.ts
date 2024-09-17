import { TestBed } from '@angular/core/testing';
import { expect } from '@jest/globals';
import { FetchClient } from './fetchClient.service';
import { FetchInterceptorService } from './fetchInterceptor.service';
import { FetchOptions, FetchParams, FetchResult } from './fetch.model';
import { handleError } from '../errors/responce-error';
import 'isomorphic-fetch';

interface FetchClientWithPrivate {
  cache: Map<string, Response>;
  buildQueryParams: (params: FetchParams) => string;
  saveCachedResponse: (key: string, responce: Response) => Promise<void>;
  fetch: <T, BodyType = unknown>(
    url: string,
    options: FetchOptions<BodyType>,
  ) => Promise<FetchResult<T>>;
}

jest.mock('./fetchInterceptor.service');
jest.mock('../errors/responce-error');
jest.mock('../errors/responce-error', () => ({
  handleError: jest.fn(),
}));
jest.useFakeTimers();

class MockBlob implements Blob {
  size: number;
  type: string;
  private readonly content: string;
  readonly mockName = 'Blob';

  constructor(contentParts: string[], options: { type: string }) {
    this.content = contentParts.join('');
    this.size = this.content.length;
    this.type = options.type;
  }

  slice(start?: number, end?: number, contentType?: string): Blob {
    return new MockBlob([this.content.slice(start, end)], {
      type: contentType || this.type,
    });
  }

  text(): Promise<string> {
    return Promise.resolve(this.content);
  }

  arrayBuffer(): Promise<ArrayBuffer> {
    const encoder = new TextEncoder();
    return Promise.resolve(encoder.encode(this.content).buffer);
  }

  stream(): ReadableStream {
    const encoder = new TextEncoder();
    const buffer = encoder.encode(this.content);
    const readableStream = new ReadableStream({
      start(controller): void {
        controller.enqueue(buffer);
        controller.close();
      },
    });
    return readableStream;
  }

  get [Symbol.toStringTag](): string {
    return this.mockName;
  }
}
globalThis.Blob = MockBlob as unknown as typeof Blob;

const url = 'http://example.com';

describe('FetchClient', () => {
  let service: FetchClient;
  let interceptorService: FetchInterceptorService;

  beforeEach(() => {
    interceptorService = new FetchInterceptorService([]);
    TestBed.configureTestingModule({
      providers: [
        FetchClient,
        { provide: FetchInterceptorService, useValue: interceptorService },
      ],
    });
    service = TestBed.inject(FetchClient);
    jest.spyOn(interceptorService, 'intercept').mockResolvedValue({
      url,
      options: {},
    });
  });

  it('should build query params correctly', () => {
    const params = { search: 'test', page: '1' };
    const queryString = (
      service as unknown as FetchClientWithPrivate
    ).buildQueryParams(params);
    expect(queryString).toBe('search=test&page=1');
  });

  it('should build cached response', async () => {
    const serviceWithPrivate = service as unknown as FetchClientWithPrivate;
    const mockResponse = new Response(JSON.stringify({ data: 'test data' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(mockResponse);
    jest.spyOn(serviceWithPrivate, 'saveCachedResponse');

    const result1 = await service.fetch<{ data: string }>(url, {
      useCache: true,
    });
    expect(serviceWithPrivate.saveCachedResponse).toBeCalled();
    const result2 = await service.fetch(url, { useCache: true });
    expect(result2.data).toEqual(result1.data);
    expect(serviceWithPrivate.cache.size).toEqual(1);
  });

  it('should make a successful fetch request with JSON response', async () => {
    const mockResponse = new Response(JSON.stringify({ data: 'test data' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(mockResponse);
    jest.spyOn(mockResponse, 'clone').mockReturnValue(mockResponse);

    const result = await service.fetch<{ data: string }>(url);
    expect(result.data).toEqual({ data: 'test data' });
    expect(interceptorService.intercept).toHaveBeenCalled();
  });

  it('should handle different response types', async () => {
    const mockJsonResponse = new Response(
      JSON.stringify({ data: 'test data' }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      },
    );
    const mockTextResponse = new Response('test data', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });

    const mockBlob = new MockBlob(['test data'], {
      type: 'application/octet-stream',
    });
    const mockBlobResponse = new Response(mockBlob, {
      status: 200,
      headers: { 'Content-Type': 'application/octet-stream' },
    });

    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(mockJsonResponse)
      .mockResolvedValueOnce(mockTextResponse)
      .mockResolvedValueOnce(mockBlobResponse);

    jest.spyOn(mockBlobResponse, 'blob').mockResolvedValueOnce(mockBlob);

    const jsonResult = await service.fetch<{ data: string }>(url, {
      responseType: 'json',
    });
    expect(jsonResult.data).toEqual({ data: 'test data' });

    const textResult = await service.fetch<string>(url, {
      responseType: 'text',
    });
    expect(textResult.data).toBe('test data');

    const blobResult = await service.fetch<Blob>(url, {
      responseType: 'blob',
    });
    const text = await blobResult.data?.text();
    expect(text).toBe('test data');
    expect(blobResult.data?.type).toBe('application/octet-stream');
  });

  it('should handle fetch error correctly', async () => {
    const mockError = new Error('Network error');
    (handleError as jest.Mock).mockReturnValueOnce(mockError);
    jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce(mockError);
    const result = await service.fetch<string>(url);
    expect(result.error).toBe(mockError);
    const mockTextResponse = new Response('test data', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
    jest
      .spyOn(globalThis, 'fetch')
      .mockReset()
      .mockResolvedValue(mockTextResponse);
    const ret = jest.spyOn(service, 'fetch');
    const responseType = 'error';
    const textResult = await service.fetch<string>(url, {
      responseType: responseType as unknown as FetchOptions['responseType'],
    });
    expect(ret).rejects.toBe(textResult);
  });
});
