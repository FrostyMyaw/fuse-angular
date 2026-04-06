import { HttpErrorResponse, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from 'app/core/auth/auth.service';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

/**
 * Centralized error handler. Funnels 401 to sign-out and surfaces others unchanged.
 */
export const errorInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const auth = inject(AuthService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        auth.signOut();
        location.reload();
      }
      return throwError(() => err);
    })
  );
};
