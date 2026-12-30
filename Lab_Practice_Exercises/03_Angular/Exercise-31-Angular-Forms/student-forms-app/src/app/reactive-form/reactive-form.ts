import { Component, ChangeDetectorRef } from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators
} from '@angular/forms';
import { StudentService } from '../services/student';

@Component({
  selector: 'app-reactive-form',
  imports: [ReactiveFormsModule],
  templateUrl: './reactive-form.html',
  styleUrl: './reactive-form.css'
})
export class ReactiveForm {

  message = '';
  error = '';
  saving = false;

  studentForm = new FormGroup({

    studentName: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3)
      ]
    }),

    department: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),

    email: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.email
      ]
    }),

    mobile: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern('[6-9][0-9]{9}')
      ]
    }),

    marks: new FormControl(0, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(0),
        Validators.max(100)
      ]
    })

  });

  constructor(
    private studentService: StudentService,
    private cdr: ChangeDetectorRef
  ) {}

  onSubmit(): void {

    if (this.studentForm.invalid || this.saving) {
      return;
    }

    this.saving = true;
    this.message = '';
    this.error = '';

    const { mobile, ...studentData } =
      this.studentForm.getRawValue();

    this.studentService.addStudent(studentData).subscribe({

      next: () => {
        this.message = 'Student registered successfully!';
        this.saving = false;
        this.studentForm.reset();
        this.cdr.markForCheck();
      },

      error: () => {
        this.error = 'Registration failed. Check the backend or email.';
        this.saving = false;
        this.cdr.markForCheck();
      }

    });
  }
}