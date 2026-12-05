import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withViewTransitions } from '@angular/router';
import { provideStore } from '@ngxs/store';
import { routes } from './app.routes';
import { authInterceptor } from '../services/auth.interceptor';
import { FavoritesState, withFavoritesStorage } from '../states/favorites/favorites.state';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideRouter(routes, withViewTransitions({ skipInitialTransition: true })),
    provideStore([FavoritesState], withFavoritesStorage()),
  ]
};
