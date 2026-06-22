import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http'; // 1. Додали імпорт для HTTP

import { routes } from './app.routes';
import { jwtInterceptor } from './interceptors/jwt.interceptor'; // 2. Додали імпорт твого інтерцептора

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    
    // 3. Оце найголовніше виправлення, яке ми впроваджуємо:
    provideHttpClient(
      withInterceptors([jwtInterceptor])
    )
  ]
};
