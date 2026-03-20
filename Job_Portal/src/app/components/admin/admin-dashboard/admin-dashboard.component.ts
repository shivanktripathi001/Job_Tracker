import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  totalUsers = 0;
  totalApplications = 0;
  totalApplied = 0;
  totalInterview = 0;
  totalOffer = 0;
  totalRejected = 0;
  successRate = 0;

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.adminService.getStats().subscribe((data: any) => {
      this.totalUsers = data.totalUsers;
      this.totalApplications = data.totalApplications;

      // ✅ Get each status count
      data.byStatus.forEach((item: any) => {
        if (item.status === 'Applied') this.totalApplied = item.count;
        if (item.status === 'Interview') this.totalInterview = item.count;
        if (item.status === 'Offer') this.totalOffer = item.count;
        if (item.status === 'Rejected') this.totalRejected = item.count;
      });

      // ✅ Calculate success rate
      if (this.totalApplications > 0) {
        this.successRate = Math.round(
          (this.totalOffer / this.totalApplications) * 100
        );
      }
    });
  }
}