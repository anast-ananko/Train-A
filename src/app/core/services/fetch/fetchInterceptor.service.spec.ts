import { TestBed } from '@angular/core/testing';
import { FetchInterceptorService } from './fetchInterceptor.service';
import { FETCH_INTERCEPTORS } from './fetchInterceptor.provider';
import { FetchInterceptor } from './fetch.model';
import 'isomorphic-fetch';

const url1 = 'http://example.com';
const url2 = 'http://test-example.com';

describe('FetchInterceptorService', () => {
  let service: FetchInterceptorService;

  beforeEach(() => {
    const mockInterceptor: FetchInterceptor = {
      intercept: jest.fn().mockResolvedValue({ url: url1, options: {} }),
    };

    TestBed.configureTestingModule({
      providers: [
        FetchInterceptorService,
        { provide: FETCH_INTERCEPTORS, useValue: [mockInterceptor] },
      ],
    });

    service = TestBed.inject(FetchInterceptorService);
  });

  it('should execute interceptors in order', async () => {
    const mockInterceptor1: FetchInterceptor = {
      intercept: jest.fn().mockResolvedValue({
        url: `${url1}/1`,
        options: { method: 'GET' },
      }),
    };

    const mockInterceptor2: FetchInterceptor = {
      intercept: jest.fn().mockResolvedValue({
        url: `${url1}/2`,
        options: { method: 'POST' },
      }),
    };

    service = new FetchInterceptorService([mockInterceptor1, mockInterceptor2]);

    const result = await service.intercept(url2, {});

    expect(mockInterceptor1.intercept).toHaveBeenCalledWith(url2, {});
    expect(mockInterceptor2.intercept).toHaveBeenCalledWith(`${url1}/1`, {
      method: 'GET',
    });

    expect(result.url).toBe(`${url1}/2`);
    expect(result.options).toEqual({ method: 'POST' });
  });
});
