import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    const user = this.authService.getUser();

    // Check if logged in first
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return false;
    }

    // Check if user is admin
    if (user.role === 'admin') {
      return true;
    } else {
      // Not admin → redirect to dashboard
      this.router.navigate(['/dashboard']);
      return false;
    }
  }
}