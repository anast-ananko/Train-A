import { NG_EVENT_PLUGINS } from '@taiga-ui/event-plugins';
import { provideAnimations } from '@angular/platform-browser/animations';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { routes } from './app.routes';
import { Store } from './store/store';
import { fetchInterceptorProvider } from './core/services/fetch/fetchInterceptor.provider';
import { httpInterceptorProvider } from './core/services/http/httpInterceptor.provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    NG_EVENT_PLUGINS,
    Store,
    provideHttpClient(withInterceptorsFromDi()),
    fetchInterceptorProvider,
    httpInterceptorProvider,
  ],
};
