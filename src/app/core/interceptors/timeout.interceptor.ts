import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { timeout } from 'rxjs/operators';

/**
 * Applies a sensible production timeout to all requests (15s by default).
 * Tune per-route if needed via HttpContext in the future.
 */
export const timeoutInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  return next(req).pipe(timeout(15000));
};
