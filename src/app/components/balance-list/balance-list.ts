import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { EmployeeService, Employee, LeaveBalance } from '../../services/EmployeeService';

@Component({
  selector: 'app-balance-list',
  imports: [RouterLink, SlicePipe],
  templateUrl: './balance-list.html',
  styleUrl: './balance-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BalanceList implements OnInit {
  private employeeService = inject(EmployeeService);
  private route = inject(ActivatedRoute);

  employeeId!: number;
  employee = signal<Employee | null>(null);
  balances = signal<LeaveBalance[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  ngOnInit() {
    this.employeeId = Number(this.route.snapshot.paramMap.get('id'));

    this.employeeService.getById(this.employeeId).subscribe({
      next: (data) => this.employee.set(data),
      error: (err) => console.error(err),
    });

    this.employeeService.getBalances(this.employeeId).subscribe({
      next: (data) => {
        this.balances.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set('Failed to load leave balances');
        this.loading.set(false);
      },
    });
  }
}
