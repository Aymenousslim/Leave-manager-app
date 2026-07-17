import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { LeaveService } from '../../services/leave';
import { EmployeeService, Employee } from '../../services/EmployeeService';

function dateRangeValidator(group: AbstractControl): ValidationErrors | null{
  const start = group.get('start_date')?.value;
  const end = group.get('end_date')?.value;
  if (start && end && new Date(end)< new Date (start)) {
    return { dateRange: true};
  }
  return null;
}

@Component({
  selector: 'app-leave-form',
  imports: [ReactiveFormsModule],
  templateUrl: './leave-form.html',
  styleUrls: ['./leave-form.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeaveForm implements OnInit {
  private fb = inject(FormBuilder);
  private leaveService = inject(LeaveService);
  private employeeService = inject(EmployeeService);
  private router = inject(Router);

  employees = signal <Employee[]>([])
  submitting = signal (false);
  error = signal <string | null>(null);

  form = this.fb.group({
    employee_id:[null as number | null, Validators.required],
    req_num:[null as number | null, Validators.required],
    leave_type: ['annual', Validators.required],
    start_date: ["",Validators.required],
    end_date:["",Validators.required],
    reason: [""],
  },
  { validators: dateRangeValidator}
);

  ngOnInit(){
    this.employeeService.getAll().subscribe({
      next: (data) => this.employees.set(data),
      error: (err) => console.error(err),
    });
  }
  onSubmit() {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }
  this.submitting.set(true);

  const payload = {
    employee_id: this.form.value.employee_id!,
    req_num: this.form.value.req_num!,
    leave_type: this.form.value.leave_type!,
    start_date: this.form.value.start_date!,
    end_date: this.form.value.end_date!,
    reason: this.form.value.reason ?? '',
  };

  this.leaveService.create(payload).subscribe({
    next: () => {
      this.submitting.set(false);
      this.router.navigate(['/leave']);
    },
    error: (err) => {
      console.error(err);
      this.submitting.set(false);
      this.error.set(err.error?.error || 'Failed to create leave request');
    },
  });
 }
}