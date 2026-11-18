import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SignOut } from './sign-out';
import { AuthSession } from '../../services/auth-session';
import { routes } from '../app.routes';

describe('SignOut', () => {
  const USER = { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [SignOut],
      providers: [provideRouter(routes)],
    });
  });

  it('should end the session even when the sign-up page fails to open', async () => {
    const session = TestBed.inject(AuthSession);
    session.start({ user: USER, token: 'signed-token' });
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockRejectedValue(new Error('Chunk failed to load'));

    await TestBed.createComponent(SignOut).componentInstance.signOut();

    expect(session.isSignedIn()).toBe(false);
  });
});
