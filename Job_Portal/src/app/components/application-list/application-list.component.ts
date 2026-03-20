import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationService } from '../../services/application.service';
import { ToastService } from '../../services/toast.service';
import { Application } from '../../models/application';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// ✅ Excel
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// ✅ PDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-application-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './application-list.component.html',
  styleUrl: './application-list.component.scss'
})
export class ApplicationListComponent implements OnInit {
  applications: Application[] = [];
  filteredApplications: Application[] = [];
  selectedStatus = 'All';
  searchQuery = '';

  statuses = ['All', 'Applied', 'Interview', 'Offer', 'Rejected'];

  constructor(
    private applicationService: ApplicationService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadApplications();
  }

  loadApplications() {
    this.applicationService.getAll().subscribe((data: Application[]) => {
      this.applications = data;
      this.applyFilters();
    });
  }

  applyFilters() {
    let result = this.applications;

    if (this.selectedStatus !== 'All') {
      result = result.filter(a => a.status === this.selectedStatus);
    }

    if (this.searchQuery.trim() !== '') {
      const query = this.searchQuery.toLowerCase();
      result = result.filter(a =>
        a.company.toLowerCase().includes(query) ||
        a.position.toLowerCase().includes(query)
      );
    }

    this.filteredApplications = result;
  }

  filterByStatus(status: string) {
    this.selectedStatus = status;
    this.applyFilters();
  }

  onSearch() {
    this.applyFilters();
  }

  editApplication(id: number) {
    this.router.navigate(['/edit', id]);
  }

  deleteApplication(id: number) {
    if (confirm('Are you sure you want to delete this application?')) {
      this.applicationService.delete(id).subscribe(() => {
        this.toastService.show('Application deleted!', 'error');
        this.loadApplications();
      });
    }
  }

  addNew() {
    this.router.navigate(['/add']);
  }

  // ✅ Export to Excel
  exportToExcel() {
    const exportData = this.filteredApplications.map((app, index) => ({
      '#': index + 1,
      'Company': app.company,
      'Position': app.position,
      'Status': app.status,
      'Date': app.date,
      'Interview Stage': app.interview_stage || '-',
      'Interview Date': app.interview_date || '-',
      'Interview Time': app.interview_time || '-',
      'Notes': app.notes || '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Applications');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    saveAs(blob, 'job_applications.xlsx');
    this.toastService.show('Excel exported successfully!', 'success');
  }

  // ✅ Export to PDF
  exportToPDF() {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Job Applications Report', 14, 20);

    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

    autoTable(doc, {
      startY: 40,
      head: [['#', 'Company', 'Position', 'Status', 'Date', 'Interview Date']],
      body: this.filteredApplications.map((app, index) => [
        index + 1,
        app.company,
        app.position,
        app.status,
        app.date,
        app.interview_date || '-'
      ]),
      headStyles: {
        fillColor: [44, 62, 80],
        textColor: 255,
        fontSize: 11
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      }
    });

    doc.save('job_applications.pdf');
    this.toastService.show('PDF exported successfully!', 'success');
  }
}