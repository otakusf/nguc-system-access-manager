import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import ucTheme from './themes/ucTheme';
import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { tokenInterceptor } from './interceptors';
import { environmentToken } from './services/tokens';
import { MessageService } from 'primeng/api';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), 
    provideRouter(routes),
    provideAnimationsAsync(),
    providePrimeNG({
        theme: {
            preset: ucTheme,
            // preset: Aura,
          
            options:{
              darkModeSelector: '.my-app-dark'
            }
        }
    }),
    {provide: environmentToken, useValue: environment},
    {provide: 'environment', useValue: environment},
    {provide: LocationStrategy, useClass: HashLocationStrategy },
    provideHttpClient(
      withInterceptors([tokenInterceptor])
    ),
    MessageService
  ]
};
