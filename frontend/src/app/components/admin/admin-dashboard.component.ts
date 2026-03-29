import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container" *ngIf="toastMessage">
      <div class="toast animate-in" [class.success]="toastType === 'success'" [class.error]="toastType === 'error'">
        {{ toastMessage }}
      </div>
    </div>

    <div class="dashboard-container animate-in">
      <div class="glass-card mb-6 p-6">
        <h2 class="text-2xl font-bold mb-2">Admin Dashboard</h2>
        <p class="text-muted">Review and approve pending user registrations.</p>
      </div>

      <div class="glass-card p-6">
        <h3 class="text-xl font-semibold mb-4 text-purple-400">Pending Approvals</h3>
        
        <div *ngIf="isLoading" class="text-center py-8">Loading users...</div>
        
        <div *ngIf="!isLoading && pendingUsers.length === 0" class="text-center py-8 text-muted">
          No pending approvals at this time.
        </div>

        <div *ngIf="!isLoading && pendingUsers.length > 0" class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name / Org</th>
                <th>Email</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of pendingUsers" (click)="selectedUser = user" style="cursor: pointer;">
                <td class="font-medium">{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td><span class="badge" [ngClass]="getRoleBadgeClass(user.role)">{{ user.role }}</span></td>
                <td>
                  <div style="display: flex; gap: 8px;" (click)="$event.stopPropagation()">
                    <button class="btn-primary btn-sm" (click)="approveUser(user.id)" [disabled]="actionLoading[user.id]">
                      Approve
                    </button>
                    <button class="btn-outline btn-sm text-red-400 border-red-400" (click)="rejectUser(user.id)" [disabled]="actionLoading[user.id]">
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- DETAIL MODAL -->
    <div class="modal-backdrop animate-in" *ngIf="selectedUser" (click)="selectedUser = null">
      <div class="glass-card modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Review Profile: {{ selectedUser.name }}</h3>
          <button class="close-btn" (click)="selectedUser = null">&times;</button>
        </div>
        
        <div class="modal-body">
          <div class="info-grid">
            <div class="info-item"><strong>Email:</strong> {{ selectedUser.email }}</div>
            <div class="info-item"><strong>Role:</strong> {{ selectedUser.role }}</div>
            <div class="info-item" *ngIf="selectedUser.phone"><strong>Phone:</strong> {{ selectedUser.phone }}</div>
            <div class="info-item" *ngIf="selectedUser.aadhaar"><strong>Aadhaar:</strong> {{ selectedUser.aadhaar }}</div>
            <div class="info-item" *ngIf="selectedUser.dob"><strong>DOB:</strong> {{ selectedUser.dob }}</div>
            <div class="info-item" *ngIf="selectedUser.gender"><strong>Gender:</strong> {{ selectedUser.gender }}</div>
            <div class="info-item" *ngIf="selectedUser.highestQualification"><strong>Qualification:</strong> {{ selectedUser.highestQualification }}</div>
            <div class="info-item" *ngIf="selectedUser.industryType"><strong>Industry:</strong> {{ selectedUser.industryType }}</div>
            <div class="info-item" *ngIf="selectedUser.website"><strong>Website:</strong> <a [href]="formatUrl(selectedUser.website)" target="_blank">{{ selectedUser.website }}</a></div>
            <div class="info-item" *ngIf="selectedUser.linkedinUrl"><strong>LinkedIn:</strong> <a [href]="formatUrl(selectedUser.linkedinUrl)" target="_blank">{{ selectedUser.linkedinUrl }}</a></div>
            <div class="info-item" *ngIf="selectedUser.contactPerson"><strong>Contact Person:</strong> {{ selectedUser.contactPerson }}</div>
          </div>

          <div class="mt-4" *ngIf="selectedUser.skills">
            <strong>Skills:</strong>
            <p>{{ selectedUser.skills }}</p>
          </div>

          <div class="mt-4" *ngIf="selectedUser.experience">
            <strong>Experience (Years):</strong> {{ selectedUser.experience }}
          </div>

          <div class="mt-4" *ngIf="selectedUser.previousWorkplaces">
            <strong>Previous Workplaces:</strong>
            <p>{{ selectedUser.previousWorkplaces }}</p>
          </div>

          <div class="mt-6" *ngIf="selectedUser.resumePath">
            <a [href]="'http://localhost:8080/api/admin/resume/' + selectedUser.id" target="_blank" class="btn-primary" style="display: inline-block; padding: 10px 20px; text-decoration: none;">
              📄 View Resume / Documents
            </a>
          </div>
        </div>

        <div class="modal-footer mt-6" style="display: flex; gap: 12px; justify-content: flex-end;">
          <button class="btn-outline" (click)="selectedUser = null">Close</button>
          <button class="btn-outline text-red-400 border-red-400" (click)="rejectUser(selectedUser.id)">Reject</button>
          <button class="btn-primary" (click)="approveUser(selectedUser.id)">Approve User</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 24px 0; }
    .glass-card { background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 24px; box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1); backdrop-filter: blur(10px); }
    .text-2xl { font-size: 1.5rem; } .text-xl { font-size: 1.25rem; } .font-bold { font-weight: 700; } .font-semibold { font-weight: 600; }
    .mb-2 { margin-bottom: 8px; } .mb-4 { margin-bottom: 16px; } .mb-6 { margin-bottom: 24px; } .p-6 { padding: 24px; } .py-8 { padding-top: 32px; padding-bottom: 32px; }
    .text-muted { color: #94a3b8; } .text-purple-400 { color: #c084fc; } .text-center { text-align: center; }
    .table-container { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; text-align: left; }
    .data-table th, .data-table td { padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .data-table th { color: #94a3b8; font-weight: 500; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; }
    .badge { padding: 4px 8px; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.05em; display: inline-block; }
    .badge.org { background: rgba(59, 130, 246, 0.2); color: #60a5fa; }
    .badge.candidate { background: rgba(16, 185, 129, 0.2); color: #34d399; }
    .badge.interviewer { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
    .btn-primary { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: opacity 0.2s; }
    .btn-primary:hover:not(:disabled) { opacity: 0.9; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-sm { padding: 6px 16px; font-size: 0.875rem; }
    .font-medium { font-weight: 500; }
    .toast-container { position: fixed; bottom: 20px; right: 20px; z-index: 9999; }
    .toast { padding: 12px 24px; border-radius: 8px; color: white; font-weight: 500; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
    .toast.success { background: #10b981; }
    .toast.error { background: #ef4444; }

    /* Modal Styles */
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
    .modal-content { width: 100%; max-width: 700px; max-height: 90vh; overflow-y: auto; background: #0f172a; border-color: #334155; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 12px; }
    .close-btn { background: none; border: none; font-size: 24px; color: #94a3b8; cursor: pointer; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
    .info-item strong { color: #94a3b8; margin-right: 8px; font-size: 14px; }
    .text-red-400 { color: #f87171; } .border-red-400 { border: 1px solid #f87171; }
    .btn-outline { background: transparent; color: white; border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s; padding: 8px 16px; }
    .btn-outline:hover { background: rgba(255,255,255,0.05); }
  `]
})
export class AdminDashboardComponent implements OnInit {
  pendingUsers: any[] = [];
  isLoading = true;
  actionLoading: { [id: number]: boolean } = {};
  selectedUser: any = null;

  toastMessage = '';
  toastType = '';

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit() {
    this.fetchPendingUsers();
  }

  formatUrl(url: string): string {
    if (!url) return '';
    if (!/^https?:\/\//i.test(url)) {
      return 'https://' + url;
    }
    return url;
  }

  getRoleBadgeClass(role: string) {
    if (role === 'ORG') return 'org';
    if (role === 'CANDIDATE') return 'candidate';
    if (role === 'INTERVIEWER') return 'interviewer';
    return '';
  }

  showToast(msg: string, type: 'success' | 'error') {
    this.toastMessage = msg;
    this.toastType = type;
    setTimeout(() => this.toastMessage = '', 4000);
  }

  fetchPendingUsers() {
    this.isLoading = true;
    this.http.get('http://localhost:8080/api/admin/pending-users', {
      headers: { Authorization: 'Bearer ' + this.authService.getToken() }
    }).subscribe({
      next: (res: any) => {
        this.pendingUsers = res;
        this.isLoading = false;
      },
      error: (err) => {
        this.showToast('Failed to load pending users', 'error');
        this.isLoading = false;
      }
    });
  }

  approveUser(userId: number) {
    this.actionLoading[userId] = true;
    this.http.post('http://localhost:8080/api/admin/approve-user/' + userId, {}, {
      headers: { Authorization: 'Bearer ' + this.authService.getToken() }
    }).subscribe({
      next: (res) => {
        this.showToast('User approved successfully!', 'success');
        this.pendingUsers = this.pendingUsers.filter(u => u.id !== userId);
        this.actionLoading[userId] = false;
        this.selectedUser = null;
      },
      error: (err) => {
        this.showToast('Failed to approve user', 'error');
        this.actionLoading[userId] = false;
      }
    });
  }

  rejectUser(userId: number) {
    this.actionLoading[userId] = true;
    this.http.delete('http://localhost:8080/api/admin/reject-user/' + userId, {
      headers: { Authorization: 'Bearer ' + this.authService.getToken() }
    }).subscribe({
      next: (res) => {
        this.showToast('User rejected and deleted.', 'success');
        this.pendingUsers = this.pendingUsers.filter(u => u.id !== userId);
        this.actionLoading[userId] = false;
        this.selectedUser = null;
      },
      error: (err) => {
        this.showToast('Failed to reject user', 'error');
        this.actionLoading[userId] = false;
      }
    });
  }
}
