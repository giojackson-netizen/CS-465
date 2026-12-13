import { withInterceptors as securityInterceptors } from '@angular/common/http';
import { authInterceptor } from './security';
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideHttpClient(securityInterceptors([authInterceptor]))]
};
