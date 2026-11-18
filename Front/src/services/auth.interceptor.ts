import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { AuthSession } from './auth-session';
import { AuthRedirect } from './auth-redirect';

/**
 * Sends the session token to the API as "Authorization: Bearer <token>".
 * When the API rejects it (expired, revoked secret), ends the session and opens the login page,
 * which brings the user back to the current page once signed in again.
 * Rejections of a token no longer in use (ended by an earlier 401, or replaced by a new sign-in) are ignored.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(AuthSession);
  const redirect = inject(AuthRedirect);
  const token = session.token();
  if (token === null || !req.url.startsWith(environment.API_URL)) {
    return next(req);
  }

  const authorized = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  return next(authorized).pipe(
    catchError((err: unknown) => {
      const rejected = err instanceof HttpErrorResponse && err.status === HttpStatusCode.Unauthorized;
      if (rejected && session.token() === token) {
        session.end();
        redirect.loginAfterExpiry();
      }

      return throwError(() => err);
    }),
  );
};
