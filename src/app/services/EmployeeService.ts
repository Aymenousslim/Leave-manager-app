import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Employee {
  id: number;
  CIN: number;
  fullname_fr: string;
  fullname_ar: string;
  grade_fr: string;
}

export interface LeaveBalance {
  id: number;
  employee_id: number;
  year: string;
  remaining_days: number;
}

const API_URL = 'http://localhost:3000/api/employees';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private http = inject(HttpClient);

  getAll(): Observable<Employee[]> {
    return this.http.get<Employee[]>(API_URL);
  }

  getById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${API_URL}/${id}`);
  }

  create(employee: Partial<Employee>): Observable<{ id: number; message: string }> {
    return this.http.post<{ id: number; message: string }>(API_URL, employee);
  }

  update(id: number, employee: Partial<Employee>): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${API_URL}/${id}`, employee);
  }
  createBalance(
  employeeId: number,
  payload: { year: number; remaining_days: number }
): Observable<{ id: number; message: string }> {
  return this.http.post<{ id: number; message: string }>(
    `${API_URL}/${employeeId}/balance`,
    payload
   );
  }

  getBalances(employeeId: number): Observable<LeaveBalance[]> {
    return this.http.get<LeaveBalance[]>(`${API_URL}/${employeeId}/balance`);
  }
  delete(id:number): Observable<{message: string }> {
    return this.http.delete<{ message: string}>(`${API_URL}/${id}`);
  }
}