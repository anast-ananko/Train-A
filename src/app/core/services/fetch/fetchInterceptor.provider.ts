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

export const fetchInterceptorProvider = {
  provide: FETCH_INTERCEPTORS,
  useFactory: (): FetchInterceptor[] => {
    const interceptors: FetchInterceptor[] = [
      // add interceptors here, as new instance (new Interceptor())
      new AuthFetchInterceptor(),
    ];

    return interceptors.length ? interceptors : [new EmptyFetchInterceptor()];
  },
};
