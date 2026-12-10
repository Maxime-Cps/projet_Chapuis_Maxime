import { TestBed } from '@angular/core/testing';
import { provideStore } from '@ngxs/store';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { AuthSession } from '../services/auth-session';
import { User } from '../interfaces/User';
import { FavoritesState } from '../states/favorites/favorites.state';

describe('App', () => {
  const USER: User = { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideStore([FavoritesState]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes),
      ],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should redirect an unknown URL to the pollution form when signed in', async () => {
    TestBed.inject(AuthSession).start({ user: USER, token: 'signed-token' });
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/pollutionForm');

    expect(router.url).toBe('/');
  });

  it('should send a signed-out visitor to the sign-up page', async () => {
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');

    expect(router.url).toBe('/signup');
  });

  it('should remember the page a signed-out visitor asked for', async () => {
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/pollutions');

    expect(router.url).toBe('/signup?redirect=%2Fpollutions');
  });

  it('should send a malformed pollution id to the pollution list', async () => {
    TestBed.inject(AuthSession).start({ user: USER, token: 'signed-token' });
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/pollutions/abc');

    expect(router.url).toBe('/pollutions');
  });

  it('should open the favorites page at /favoris', async () => {
    TestBed.inject(AuthSession).start({ user: USER, token: 'signed-token' });
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/favoris');

    expect(router.url).toBe('/favoris');
  });

  it('should keep a signed-in user away from the login page', async () => {
    TestBed.inject(AuthSession).start({ user: USER, token: 'signed-token' });
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/login');

    expect(router.url).toBe('/pollutions');
  });
});
