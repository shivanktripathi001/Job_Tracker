import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  toast$ = new Subject<Toast | null>();

  show(message: string, type: Toast['type'] = 'info') {
    this.toast$.next({ message, type });
    setTimeout(() => this.toast$.next(null), 3000);
  }
}
