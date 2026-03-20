import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private apiUrl = 'http://localhost:3000/api/admin';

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

  // GET - Admin dashboard stats
  getStats() {
    return this.http.get(`${this.apiUrl}/stats`,
      { headers: this.getHeaders() });
  }

  // GET - All users
  getAllUsers() {
    return this.http.get(`${this.apiUrl}/users`,
      { headers: this.getHeaders() });
  }

  // GET - All applications
  getAllApplications() {
    return this.http.get(`${this.apiUrl}/applications`,
      { headers: this.getHeaders() });
  }

  // DELETE - Delete user
  deleteUser(id: number) {
    return this.http.delete(`${this.apiUrl}/users/${id}`,
      { headers: this.getHeaders() });
  }
}