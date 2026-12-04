import { inject, Service } from '@angular/core';
import { StorageEngine } from '@ngxs/storage-plugin';
import { AuthSession } from '../../services/auth-session';

/**
 * localStorage with one entry per signed-in user, so users of the same browser
 * never see each other's data: key `favorites` is stored as `favorites.12` for user 12.
 * Signed out, nothing is read or written.
 */
@Service()
export class FavoritesStorage implements StorageEngine {
  private readonly session = inject(AuthSession);

  getItem(key: string): string | null {
    const userKey = this.userKey(key);
    if (userKey === null) {
      return null;
    }

    return localStorage.getItem(userKey);
  }

  setItem(key: string, value: string) {
    const userKey = this.userKey(key);
    if (userKey === null) {
      return;
    }

    localStorage.setItem(userKey, value);
  }

  private userKey(key: string): string | null {
    const user = this.session.user();
    return user === null ? null : `${key}.${user.id}`;
  }
}
