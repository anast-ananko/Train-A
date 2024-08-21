import { Injectable, Inject } from '@angular/core';
import { FETCH_INTERCEPTORS } from './fetchInterceptor.provider';
import { FetchInterceptor, InterceptOptions } from './fetch.model';

@Injectable({
  providedIn: 'root',
})
export class FetchInterceptorService {
  constructor(
    @Inject(FETCH_INTERCEPTORS)
    private readonly interceptors: FetchInterceptor[] = [],
  ) {}

  async intercept(
    url: string,
    options: RequestInit,
  ): Promise<InterceptOptions> {
    return this.interceptors.reduce<Promise<InterceptOptions>>(
      async (previousInterceptorPromise, currentInterceptor) => {
        const { url: prevUrl, options: prevOptions } =
          await previousInterceptorPromise;
        return currentInterceptor.intercept(prevUrl, prevOptions);
      },
      Promise.resolve({ url, options }),
    );
  }
}
