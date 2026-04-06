import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.tokens';

/**
 * Simple file upload/download helper for backend endpoints. Keep as plug-and-play until backend is ready.
 */
@Injectable({ providedIn: 'root' })
export class FileApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** POST multipart/form-data to a path under the API base URL. */
  upload(path: string, file: File, signal?: AbortSignal): Observable<HttpEvent<unknown>> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<HttpEvent<unknown>>(`${this.baseUrl}${path}`, form, {
      reportProgress: true,
      observe: 'events',
      signal,
    });
  }

  /** GET a Blob (e.g., file download) from a path under the API base URL. */
  download(path: string, signal?: AbortSignal): Observable<Blob> {
    return this.http.get(`${this.baseUrl}${path}`, { responseType: 'blob' as const, signal });
  }
}
