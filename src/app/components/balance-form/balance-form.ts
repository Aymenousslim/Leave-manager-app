import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeService, Employee } from '../../services/EmployeeService';


@Component({
  selector: 'app-balance-form',
  imports: [ReactiveFormsModule],
  templateUrl: './balance-form.html',
  styleUrl: './balance-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BalanceForm implements OnInit {
  private fb= inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private route = inject (ActivatedRoute);
  private router = inject(Router);

  employeeId!: number;
  employee = signal<Employee  | null>(null);
  submitting = signal(false);
  error = signal<string  |  null>(null);

  form = this.fb.group({
    year: [new Date().getFullYear(),Validators.required],
    remaining_days: [22, [Validators.required, Validators.max(22),Validators.min(0)]],
    });
    ngOnInit() {
      this.employeeId = Number (this.route.snapshot.paramMap.get('id'));
      this.employeeService.getById(this.employeeId).subscribe({
        next: (date) => this.employee.set(date),
        error: (err) => console.error(err),
      });
    }

    onSubmit(){
      if (this.form.invalid){
        this.form.markAllAsTouched();
        return;
      }
      this.submitting.set(true);

      const payload = {
        year: this.form.value.year!,
        remaining_days: this.form.value.remaining_days!,
      };

      this.employeeService.createBalance(this.employeeId, payload).subscribe({
        next: () =>{
          this.submitting.set(false);
          this.router.navigate(['/employees', this.employeeId, 'balance']);
        },
        error: (err) => {
          console.error(err);
          this.submitting.set(false);
          this.error.set(err.error?.error || 'Failed to create leave balance' );
        },
      });
    }
  }
