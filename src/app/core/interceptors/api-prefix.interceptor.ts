import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';

/**
 * Adds "/api" to relative URLs that start with "/" but not with "http".
 * Keep disabled until you want to move common "/api" prefix out of services.
 */
export const apiPrefixInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  if (req.url.startsWith('http')) return next(req);
  const url = req.url.startsWith('/') ? `/api${req.url}` : req.url;
  const newReq = req.clone({ url });
  return next(newReq);
};
