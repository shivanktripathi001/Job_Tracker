import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ApplicationService } from '../../services/application.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  profileForm!: FormGroup;
  passwordForm!: FormGroup;

  // ✅ User info
  user: any = {};

  // ✅ Account statistics
  totalApplications = 0;
  totalApplied = 0;
  totalInterview = 0;
  totalOffer = 0;
  totalRejected = 0;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private applicationService: ApplicationService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    // ✅ Initialize forms
    this.profileForm = this.fb.group({
      name: ['', Validators.required]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    });

    // ✅ Load user profile
    this.loadProfile();

    // ✅ Load user statistics
    this.loadStats();
  }

  loadProfile() {
    this.authService.getProfile().subscribe((data: any) => {
      this.user = data;
      this.profileForm.patchValue({ name: data.name });
    });
  }

  loadStats() {
    this.applicationService.getAll().subscribe((data: any) => {
      this.totalApplications = data.length;
      this.totalApplied = data.filter((a: any) => a.status === 'Applied').length;
      this.totalInterview = data.filter((a: any) => a.status === 'Interview').length;
      this.totalOffer = data.filter((a: any) => a.status === 'Offer').length;
      this.totalRejected = data.filter((a: any) => a.status === 'Rejected').length;
    });
  }

  // ✅ Update profile name
  updateProfile() {
    if (this.profileForm.invalid) return;

    this.authService.updateProfile(this.profileForm.value).subscribe({
      next: () => {
        // Update name in localStorage
        const user = this.authService.getUser();
        user.name = this.profileForm.value.name;
        this.authService.saveUser(user);
        this.toastService.show('Profile updated successfully!', 'success');
      },
      error: (err) => {
        this.toastService.show(err.error.message || 'Update failed!', 'error');
      }
    });
  }

  // ✅ Change password
  changePassword() {
    if (this.passwordForm.invalid) return;

    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.value;

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      this.toastService.show('New passwords do not match!', 'error');
      return;
    }

    this.authService.changePassword({ currentPassword, newPassword }).subscribe({
      next: () => {
        this.toastService.show('Password changed successfully!', 'success');
        this.passwordForm.reset();
      },
      error: (err) => {
        this.toastService.show(err.error.message || 'Password change failed!', 'error');
      }
    });
  }
}