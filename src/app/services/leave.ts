import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LeaveRequest {
  id: number;
  employee_id: number;
  req_num: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  fullname_fr: string;
  fullname_ar: string;
}

const API_URL = 'http://localhost:3000/api/leave';

@Injectable({
  providedIn: 'root',
})
export class LeaveService {
  private http = inject(HttpClient);

  getAll(status?: string): Observable<LeaveRequest[]> {
    const url = status ? `${API_URL}?status=${status}` : API_URL;
    return this.http.get<LeaveRequest[]>(url);
  }

  create(request: Partial<LeaveRequest>): Observable<{ id: number; message: string }> {
    return this.http.post<{ id: number; message: string }>(API_URL, request);
  }

  approve(id: number): Observable<{ message: string; days_deducted: number }> {
    return this.http.patch<{ message: string; days_deducted: number }>(`${API_URL}/${id}/approve`, {});
  }

  reject(id: number): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${API_URL}/${id}/reject`, {});
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_URL}/${id}`);
  }
}