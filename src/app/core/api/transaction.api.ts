import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TransactionDto } from '../../models/transaction.dto';
import { ApiClient } from './api.client';
import { PagedResult } from './api.types';

@Injectable({ providedIn: 'root' })
export class TransactionApi {
  private readonly api = inject(ApiClient);

  // TODO: Enable when backend is ready
  list(page: number, pageSize: number, month?: string): Observable<PagedResult<TransactionDto>> {
    return this.api.get<PagedResult<TransactionDto>>('/transactions', { params: { page, pageSize, month } });
  }

  getById(id: string): Observable<TransactionDto> {
    return this.api.get<TransactionDto>(`/transactions/${id}`);
  }

  create(dto: Omit<TransactionDto, 'id'>): Observable<TransactionDto> {
    return this.api.post<TransactionDto>('/transactions', dto);
  }

  update(id: string, dto: Partial<TransactionDto>): Observable<TransactionDto> {
    return this.api.put<TransactionDto>(`/transactions/${id}`, dto);
  }

  remove(id: string): Observable<void> {
    return this.api.delete<void>(`/transactions/${id}`);
  }
}
