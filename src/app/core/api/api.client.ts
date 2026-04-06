import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_BASE_URL } from 'app/core/api/api.tokens';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, retryWhen, scan, switchMap } from 'rxjs/operators';
import { ApiError } from './api.types';

// Centralized backoff helper; conservative defaults to avoid duplicate writes
function backoff(maxRetries = 2, initialDelayMs = 300) {
  return retryWhen((errors) =>
    errors.pipe(
      scan((acc, err) => {
        if (acc.attempt >= maxRetries) throw err;
        return { attempt: acc.attempt + 1 } as { attempt: number };
      }, { attempt: 0 as number }),
      switchMap(({ attempt }) => timer(initialDelayMs * Math.pow(2, attempt)))
    )
  );
}

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  private mapError = <T>() =>
    catchError((err) => {
      const apiErr: ApiError = {
        status: err?.status ?? 0,
        message: err?.error?.message ?? err?.message ?? 'Network error',
        details: err?.error ?? err,
      };
      return throwError(() => apiErr);
    });

  // GET helper with optional params/cancellation
  get<T>(path: string, options?: { params?: Record<string, any>; headers?: HttpHeaders; signal?: AbortSignal }): Observable<T> {
    const { params, headers, signal } = options || {};
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach((k) => {
        const v = (params as any)[k];
        if (v !== undefined && v !== null && v !== '') {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.http
      .get<T>(`${this.baseUrl}${path}`, { params: httpParams, headers, signal })
      .pipe(backoff(2, 300), this.mapError());
  }

  post<T>(path: string, body?: any, options?: { headers?: HttpHeaders; signal?: AbortSignal }): Observable<T> {
    const { headers, signal } = options || {};
    return this.http
      .post<T>(`${this.baseUrl}${path}`, body, { headers, signal })
      .pipe(backoff(1, 300), this.mapError());
  }

  put<T>(path: string, body?: any, options?: { headers?: HttpHeaders; signal?: AbortSignal }): Observable<T> {
    const { headers, signal } = options || {};
    return this.http
      .put<T>(`${this.baseUrl}${path}`, body, { headers, signal })
      .pipe(backoff(1, 300), this.mapError());
  }

  patch<T>(path: string, body?: any, options?: { headers?: HttpHeaders; signal?: AbortSignal }): Observable<T> {
    const { headers, signal } = options || {};
    return this.http
      .patch<T>(`${this.baseUrl}${path}`, body, { headers, signal })
      .pipe(backoff(1, 300), this.mapError());
  }

  delete<T>(path: string, options?: { params?: Record<string, any>; headers?: HttpHeaders; signal?: AbortSignal }): Observable<T> {
    const { params, headers, signal } = options || {};
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach((k) => {
        const v = (params as any)[k];
        if (v !== undefined && v !== null && v !== '') {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.http
      .delete<T>(`${this.baseUrl}${path}`, { params: httpParams, headers, signal })
      .pipe(backoff(1, 300), this.mapError());
  }
}
