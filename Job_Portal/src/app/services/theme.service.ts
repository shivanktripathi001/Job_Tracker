import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private darkMode = false;

  constructor() {
    if (typeof localStorage !== 'undefined') {
      this.darkMode = localStorage.getItem('theme') === 'dark';
      this.applyTheme();
    }
  }

  toggleTheme() {
    this.darkMode = !this.darkMode;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('theme', this.darkMode ? 'dark' : 'light');
    }
    this.applyTheme();
  }

  isDarkMode() {
    return this.darkMode;
  }

  private applyTheme() {
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('dark-mode', this.darkMode);
    }
  }
}
