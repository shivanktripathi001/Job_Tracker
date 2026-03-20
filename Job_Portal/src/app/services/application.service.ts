import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Application } from '../models/application';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private apiUrl = 'http://localhost:3000/api/applications';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // ✅ Get token headers
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'authorization': this.authService.getToken() || ''
    });
  }

  getAll(): Observable<Application[]> {
    return this.http.get<Application[]>(this.apiUrl, 
      { headers: this.getHeaders() });
  }

  getByStatus(status: string): Observable<Application[]> {
    return this.http.get<Application[]>(`${this.apiUrl}?status=${status}`,
      { headers: this.getHeaders() });
  }

  getById(id: number): Observable<Application> {
    return this.http.get<Application>(`${this.apiUrl}/${id}`,
      { headers: this.getHeaders() });
  }

  add(app: Application): Observable<any> {
    return this.http.post(this.apiUrl, app,
      { headers: this.getHeaders() });
  }

  update(id: number, app: Application): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, app,
      { headers: this.getHeaders() });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`,
      { headers: this.getHeaders() });
  }
}