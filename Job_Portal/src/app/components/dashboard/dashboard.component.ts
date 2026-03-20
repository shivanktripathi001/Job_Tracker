import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { ApplicationService } from '../../services/application.service';
import { Application } from '../../models/application';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart } from 'chart.js';

Chart.register(ChartDataLabels);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  totalApplications = 0;
  totalApplied = 0;
  totalInterview = 0;
  totalOffer = 0;
  totalRejected = 0;

  // ✅ Upcoming interviews list
  upcomingInterviews: Application[] = [];

  pieChartData: ChartData<'pie'> = {
    labels: ['Applied', 'Interview', 'Offer', 'Rejected'],
    datasets: [{
      data: [0, 0, 0, 0],
      backgroundColor: ['#3498db', '#f39c12', '#27ae60', '#e74c3c']
    }]
  };

  pieChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom'
      },
      datalabels: {
        formatter: (value, context) => {
          const dataset = context.dataset.data as number[];
          const total = dataset.reduce((a, b) => a + b, 0);
          const percentage = ((value / total) * 100).toFixed(1);
          return `${value}\n(${percentage}%)`;
        },
        color: 'white',
        font: {
          size: 13,
          weight: 'bold'
        }
      }
    }
  };

  barChartData: ChartData<'bar'> = {
    labels: ['Applied', 'Interview', 'Offer', 'Rejected'],
    datasets: [{
      label: 'Applications',
      data: [0, 0, 0, 0],
      backgroundColor: ['#3498db', '#f39c12', '#27ae60', '#e74c3c']
    }]
  };

  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      datalabels: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  constructor(private applicationService: ApplicationService) {}

  ngOnInit() {
    this.applicationService.getAll().subscribe((data: Application[]) => {
      // ✅ Calculate stats
      this.totalApplications = data.length;
      this.totalApplied = data.filter(a => a.status === 'Applied').length;
      this.totalInterview = data.filter(a => a.status === 'Interview').length;
      this.totalOffer = data.filter(a => a.status === 'Offer').length;
      this.totalRejected = data.filter(a => a.status === 'Rejected').length;

      // ✅ Get upcoming interviews
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      this.upcomingInterviews = data
        .filter(a => {
          if (!a.interview_date) return false;
          const interviewDate = new Date(a.interview_date);
          interviewDate.setHours(0, 0, 0, 0);
          return interviewDate >= today;
        })
        .sort((a, b) =>
          new Date(a.interview_date!).getTime() -
          new Date(b.interview_date!).getTime()
        );

      // ✅ Update charts
      this.pieChartData = {
        labels: ['Applied', 'Interview', 'Offer', 'Rejected'],
        datasets: [{
          data: [
            this.totalApplied,
            this.totalInterview,
            this.totalOffer,
            this.totalRejected
          ],
          backgroundColor: ['#3498db', '#f39c12', '#27ae60', '#e74c3c']
        }]
      };

      this.barChartData = {
        labels: ['Applied', 'Interview', 'Offer', 'Rejected'],
        datasets: [{
          label: 'Applications',
          data: [
            this.totalApplied,
            this.totalInterview,
            this.totalOffer,
            this.totalRejected
          ],
          backgroundColor: ['#3498db', '#f39c12', '#27ae60', '#e74c3c']
        }]
      };
    });
  }

  // ✅ Check if interview is today
  isToday(date: string): boolean {
    const today = new Date();
    const interviewDate = new Date(date);
    return (
      today.getFullYear() === interviewDate.getFullYear() &&
      today.getMonth() === interviewDate.getMonth() &&
      today.getDate() === interviewDate.getDate()
    );
  }

  // ✅ Check if interview is tomorrow
  isTomorrow(date: string): boolean {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const interviewDate = new Date(date);
    return (
      tomorrow.getFullYear() === interviewDate.getFullYear() &&
      tomorrow.getMonth() === interviewDate.getMonth() &&
      tomorrow.getDate() === interviewDate.getDate()
    );
  }
}