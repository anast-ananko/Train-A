import { InjectionToken } from '@angular/core';
import { FetchInterceptor, InterceptOptions } from './fetch.model';
import { AuthFetchInterceptor } from '../../interceptors/auth-fetch.interceptor';

class EmptyFetchInterceptor implements FetchInterceptor {
  async intercept(
    url: string,
    options: RequestInit,
  ): Promise<InterceptOptions> {
    return { url, options };
  }
}

export const FETCH_INTERCEPTORS = new InjectionToken<FetchInterceptor[]>(
  'FETCH_INTERCEPTORS',
);

/**
 * Provides an array of FetchInterceptor instances.
 *
 * This provider uses a factory function to create an array of FetchInterceptor instances.
 * If no interceptors are added, it defaults to using an instance of EmptyFetchInterceptor.
 *
 */
export const fetchInterceptorProvider = {
  provide: FETCH_INTERCEPTORS,
  useFactory: (): FetchInterceptor[] => {
    const interceptors: FetchInterceptor[] = [
      // Add interceptors here, as new instance (new Interceptor())
      new AuthFetchInterceptor(),
    ];

    return interceptors.length ? interceptors : [new EmptyFetchInterceptor()];
  },
};
