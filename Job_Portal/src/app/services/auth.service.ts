import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/auth';

  constructor(private http: HttpClient) {}

  // ✅ Get token headers
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'authorization': this.getToken() || ''
    });
  }

  register(data: any) {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  login(data: any) {
    return this.http.post(`${this.apiUrl}/login`, data);
  }

  private isBrowser() {
    return typeof localStorage !== 'undefined';
  }

  saveToken(token: string) {
    if (this.isBrowser()) localStorage.setItem('token', token);
  }

  getToken() {
    return this.isBrowser() ? localStorage.getItem('token') : null;
  }

  saveUser(user: any) {
    if (this.isBrowser()) localStorage.setItem('user', JSON.stringify(user));
  }

  getUser() {
    return this.isBrowser() ? JSON.parse(localStorage.getItem('user') || '{}') : {};
  }

  isLoggedIn() {
    return this.isBrowser() ? !!localStorage.getItem('token') : false;
  }

  logout() {
    if (this.isBrowser()) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  // ✅ Get profile from backend
  getProfile() {
    return this.http.get(`${this.apiUrl}/profile`,
      { headers: this.getHeaders() });
  }

  // ✅ Update name
  updateProfile(data: any) {
    return this.http.put(`${this.apiUrl}/profile`, data,
      { headers: this.getHeaders() });
  }

  // ✅ Change password
  changePassword(data: any) {
    return this.http.put(`${this.apiUrl}/change-password`, data,
      { headers: this.getHeaders() });
  }
}