import { ChangeDetectionStrategy, Component, inject, signal,OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmployeeService, Employee } from '../../services/EmployeeService';

@Component({
  selector: 'app-employee-list',
  imports: [RouterLink],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeList implements OnInit {
  private EmployeeService = inject(EmployeeService);

  employees = signal<Employee[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);
  actionError = signal<string | null>(null);

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees(){
    this.loading.set(true);
    this.EmployeeService.getAll().subscribe({
      next: (date) => {
        this.employees.set(date);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set('failed to load employees');
        this.loading.set(false);
      }
    });
  }
  
  deleteEmployee(id:number){
    if (!confirm('delete this employee?')){
      return;
    }
    this.actionError.set(null);
    this.EmployeeService.delete(id).subscribe({
      next: () => this.loadEmployees(),
      error:(err) => {
        console.error(err);
        this.actionError.set(err.error?.error ||'failed to delete employee' );
      },
    });
  }
}
