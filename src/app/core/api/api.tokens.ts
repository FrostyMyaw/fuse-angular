import { InjectionToken } from '@angular/core';

/**
 * Single source of truth for the backend base URL.
 * Replace the default with your ASP.NET API base (e.g., https://api.example.com)
 * Overwrites any previous API-related comments with this one.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  factory: () => 'http://localhost:5000', // ASP.NET default dev port example
});
