import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../services/admin.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss'
})
export class AdminUsersComponent implements OnInit {
  users: any[] = [];

  constructor(
    private adminService: AdminService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.adminService.getAllUsers().subscribe((data: any) => {
      this.users = data;
    });
  }

  deleteUser(id: number) {
    if (confirm('Are you sure? This will delete user and all their applications!')) {
      this.adminService.deleteUser(id).subscribe(() => {
        this.toastService.show('User deleted successfully!', 'error');
        this.loadUsers();
      });
    }
  }
}