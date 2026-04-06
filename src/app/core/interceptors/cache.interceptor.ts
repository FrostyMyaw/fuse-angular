import { HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

/**
 * Simple in-memory cache for GET requests. Bust manually by reloading app or enhancing with keys.
 */
const cache = new Map<string, HttpResponse<unknown>>();

export const cacheInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  if (req.method !== 'GET') return next(req);
  const key = req.urlWithParams;
  const cached = cache.get(key);
  if (cached) return of(cached.clone());
  return next(req).pipe(
    tap((evt) => {
      if (evt instanceof HttpResponse) cache.set(key, evt.clone());
    })
  );
};
