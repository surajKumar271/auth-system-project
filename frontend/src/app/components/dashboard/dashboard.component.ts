import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  user: any;
  dashboardData: any;
  adminData: any;
  error: string = '';
  toastMessage: { text: string, type: 'success' | 'error' } | null = null;
  
  tokenExpiry: Date | null = null;
  authStatus: boolean = false;
  isLoadingData: boolean = false;
  isAdminLoading: boolean = false;

  private authService = inject(AuthService);
  private http = inject(HttpClient);

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      this.updateTokenInfo();
    });

    this.fetchDashboardData();
    if (this.user?.role === 'admin') {
      this.fetchAdminData();
    }
  }

  updateTokenInfo() {
    this.tokenExpiry = this.authService.getTokenExpiry();
    this.authStatus = this.authService.isAuthenticated();
  }

  fetchDashboardData() {
    this.isLoadingData = true;
    this.error = '';
    this.http.get('http://localhost:3000/api/dashboard').subscribe({
      next: (data) => {
        this.dashboardData = data;
        this.isLoadingData = false;
      },
      error: (err) => {
        this.error = 'Failed to load protected data.';
        this.isLoadingData = false;
        this.showToast('Failed to load dashboard', 'error');
      }
    });
  }

  fetchAdminData() {
    this.isAdminLoading = true;
    this.http.get('http://localhost:3000/api/admin').subscribe({
      next: (data) => {
        this.adminData = data;
        this.isAdminLoading = false;
      },
      error: (err) => {
        this.isAdminLoading = false;
        this.showToast('Failed to load admin panel', 'error');
      }
    });
  }

  checkAuthStatus() {
    this.updateTokenInfo();
    this.showToast(this.authStatus ? 'User is authenticated' : 'Authentication expired', this.authStatus ? 'success' : 'error');
  }

  refreshToken() {
    this.authService.refreshToken().subscribe({
      next: () => {
        this.updateTokenInfo();
        this.showToast('Token refreshed successfully', 'success');
      },
      error: () => this.showToast('Failed to refresh token', 'error')
    });
  }

  showToast(text: string, type: 'success' | 'error') {
    this.toastMessage = { text, type };
    setTimeout(() => this.toastMessage = null, 3000);
  }

  logout() {
    this.authService.logout();
  }
}
