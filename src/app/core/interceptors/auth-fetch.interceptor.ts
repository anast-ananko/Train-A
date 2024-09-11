import { Injectable, inject } from '@angular/core';
import {
  FetchInterceptor,
  InterceptOptions,
} from '../services/fetch/fetch.model';
import { Store } from '../../store/store';

@Injectable()
export class AuthFetchInterceptor implements FetchInterceptor {
  private readonly store = inject(Store);

  async intercept(
    url: string,
    options: RequestInit,
  ): Promise<InterceptOptions> {
    const isLocalApi = url.startsWith('/api');
    const token = this.store.token();

    if (isLocalApi && token) {
      /*
       * When api will support case-insensitive
       * syntax headers below code remove
       * commented code leave
       */

      // if (!options.headers) {
      //   options.headers = new Headers();
      // }

      // (options.headers as Headers).append('Authorization', `Bearer ${token}`);

      if (!options.headers) {
        options.headers = {};
      }

      if (options.headers instanceof Headers) {
        const headersObj: { [key: string]: string } = {};
        options.headers.forEach((value, key) => {
          headersObj[key] = value;
        });
        options.headers = headersObj;
      }

      (options.headers as { [key: string]: string })['Authorization'] =
        `Bearer ${token}`;
    }

    return { url, options };
  }
}
