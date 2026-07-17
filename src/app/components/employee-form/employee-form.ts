import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeService } from '../../services/EmployeeService';

@Component({
  selector: 'app-employee-form',
  imports: [ReactiveFormsModule],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeForm implements OnInit {
  private fb = inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditMode = signal(false);
  employeeId!: number;
  loading = signal(false);
  submitting = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    CIN: [null as number | null, Validators.required],
    fullname_fr: ['', Validators.required],
    fullname_ar: [''],
    doe: [''],
    dob: [''],
    grade_ar: [''],
    grade_fr: [''],
    phon: [null as number | null],
    office: [''],
    service: [''],
  });

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode.set(true);
      this.employeeId = Number(idParam);
      this.loading.set(true);
      this.employeeService.getById(this.employeeId).subscribe({
        next: (data) => {
          this.form.patchValue(data);
          this.loading.set(false);
        },
        error: (err) => {
          console.error(err);
          this.error.set('Failed to load employee');
          this.loading.set(false);
        },
      });
    }
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);

    const payload = this.form.value;
    const request = this.isEditMode()
      ? this.employeeService.update(this.employeeId, payload)
      : this.employeeService.create(payload);

    request.subscribe({
      next: () => {
        this.submitting.set(false);
        this.router.navigate(['/employees']);
      },
      error: (err) => {
        console.error(err);
        this.submitting.set(false);
        this.error.set(err.error?.error || 'Failed to save employee');
      },
    });
  }
}