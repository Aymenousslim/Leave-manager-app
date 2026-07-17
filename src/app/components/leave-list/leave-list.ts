import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { LeaveService, LeaveRequest } from '../../services/leave';



@Component({
  selector: 'app-leave-list',
  imports: [RouterLink, DatePipe],
  templateUrl: './leave-list.html',
  styleUrl: './leave-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeaveList  implements OnInit {
  private leaveService = inject(LeaveService);
  requests = signal<LeaveRequest[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);
  actionError = signal<string | null>(null);

  ngOnInit() {
    this.loadRequests();
  }
   loadRequests(){
    this.loading.set(true);
    this.leaveService.getAll().subscribe({
      next: (date) => {
        this.requests.set(date);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('failed to load leave requests');
        this.loading.set(false);
      }
    });
  }

  approve(id: number){
    this.actionError.set(null);
    this.leaveService.approve(id).subscribe({
      next: () => this.loadRequests(),
      error: (err) => {
        console.error(err);
       this.actionError.set(err.error?.error || 'Failed to approve');
      },
    });
  }

  reject(id: number){
    this.actionError.set(null);
    this.leaveService.reject(id).subscribe({
        next: () => this.loadRequests(),
        error: (err) => {
        console.error(err);
        this.actionError.set(err.error?.error || 'Failed to reject');
       },
    });
  }

  statusClasses(status: LeaveRequest['status']): string {
    switch (status) {
      case 'approved':
        return 'bg-accent/10 text-accent';
      case 'rejected':
        return 'bg-danger/10 text-danger';
      default:
        return 'bg-amber-100 text-amber-700';
    }
  }

  deleteRequest(id: number) {
    if (!confirm('Delete this leave request?')) {
      return;
    }
    this.actionError.set(null);
    this.leaveService.delete(id).subscribe({
      next: () => this.loadRequests(),
      error:(err) => {
        console.error(err);
        this.actionError.set(err.error?.error || 'Failed to delete request');
      },
    });
  }
}

