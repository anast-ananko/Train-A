import { Injectable, inject } from '@angular/core';
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpHeaders,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { Store } from '../../store/store';

@Injectable()
export class AuthHttpInterceptor implements HttpInterceptor {
  private readonly store = inject(Store);

  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler,
  ): Observable<HttpEvent<unknown>> {
    const token = this.store.token();

    const isLocalApi = req.url.startsWith('/api');

    if (token && isLocalApi) {
      /*
       * When api will support case-insensitive
       * syntax headers below code remove
       * commented code leave
       */

      // const cloned = req.clone({
      //   setHeaders: {
      //     Authorization: `Bearer ${token}`,
      //   },
      // });
      const headers = new HttpHeaders({
        Authorization: `Bearer ${token}`,
      });
      const cloned = req.clone({ headers });
      return next.handle(cloned);
    }
    return next.handle(req);
  }
}
