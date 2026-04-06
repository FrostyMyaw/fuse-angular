import { HttpErrorResponse, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { retryWhen, scan, delay } from 'rxjs/operators';

/**
 * Retries idempotent GET requests up to 2 times with small backoff on transient errors.
 */
export const retryBackoffInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const isGet = req.method === 'GET';
  return next(req).pipe(
    isGet
      ? retryWhen((errors) =>
          errors.pipe(
            scan((acc, err: HttpErrorResponse) => {
              const retryable = ![400, 401, 403, 404].includes(err.status);
              if (!retryable || acc >= 2) throw err;
              return acc + 1;
            }, 0),
            delay(300)
          )
        )
      : (src) => src
  );
};
