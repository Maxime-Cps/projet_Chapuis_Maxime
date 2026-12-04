import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withViewTransitions } from '@angular/router';
import { provideStore } from '@ngxs/store';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { routes } from './app.routes';
import { authInterceptor } from '../services/auth.interceptor';
import { FAVORITES_STATE_TOKEN, FavoritesState } from '../states/favorites/favorites.state';
import { FavoritesStorage } from '../states/favorites/favorites.storage';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideRouter(routes, withViewTransitions({ skipInitialTransition: true })),
    provideStore(
      [FavoritesState],
      withNgxsStoragePlugin({ keys: [{ key: FAVORITES_STATE_TOKEN, engine: FavoritesStorage }] }),
    ),
  ]
};
