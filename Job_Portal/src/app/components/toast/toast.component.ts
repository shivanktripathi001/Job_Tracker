import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss'
})
export class ToastComponent implements OnInit {

  // Holds current toast data
  toast: Toast | null = null;

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    // Watch for any new toast messages from the service
    this.toastService.toast$.subscribe((toast) => {
      this.toast = toast;
    });
  }
}