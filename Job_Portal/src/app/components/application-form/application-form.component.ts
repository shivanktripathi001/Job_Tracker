import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApplicationService } from '../../services/application.service';
import { ToastService } from '../../services/toast.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-application-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './application-form.component.html',
  styleUrl: './application-form.component.scss'
})
export class ApplicationFormComponent implements OnInit {
  appForm!: FormGroup;
  isEditMode = false;
  applicationId!: number;

  statuses = ['Applied', 'Interview', 'Offer', 'Rejected'];

  constructor(
    private fb: FormBuilder,
    private applicationService: ApplicationService,
    private toastService: ToastService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.appForm = this.fb.group({
      company: ['', Validators.required],
      position: ['', Validators.required],
      status: ['Applied', Validators.required],
      date: ['', Validators.required],
      interview_stage: [''],
      interview_date: [''],
      interview_time: [''],
      notes: ['']
    });

    // Check if edit mode
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.applicationId = params['id'];
        this.applicationService.getById(this.applicationId).subscribe(data => {
          // Fix date format
          data.date = new Date(data.date).toISOString().split('T')[0];

          // Fix interview date format if exists
          if (data.interview_date) {
            data.interview_date = new Date(data.interview_date)
              .toISOString().split('T')[0];
          }
          this.appForm.patchValue(data);
        });
      }
    });
  }

  // Format date before submitting
  formatDate(date: string): string {
    return new Date(date).toISOString().split('T')[0];
  }

  onSubmit() {
    if (this.appForm.invalid) return;

    const formData = {
      ...this.appForm.value,
      date: this.formatDate(this.appForm.value.date),
      interview_date: this.appForm.value.interview_date
        ? this.formatDate(this.appForm.value.interview_date)
        : null
    };

    if (this.isEditMode) {
      this.applicationService.update(this.applicationId, formData).subscribe(() => {
        this.toastService.show('Application updated successfully!', 'success');
        this.router.navigate(['/applications']);
      });
    } else {
      this.applicationService.add(formData).subscribe(() => {
        this.toastService.show('Application added successfully!', 'success');
        this.router.navigate(['/applications']);
      });
    }
  }

  onCancel() {
    this.router.navigate(['/applications']);
  }
}