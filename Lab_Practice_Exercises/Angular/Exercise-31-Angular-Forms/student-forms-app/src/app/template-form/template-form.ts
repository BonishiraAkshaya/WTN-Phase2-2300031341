import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { StudentService } from '../services/student';

@Component({
  selector: 'app-template-form',
  imports: [FormsModule],
  templateUrl: './template-form.html',
  styleUrl: './template-form.css'
})
export class TemplateForm {

  student = {
    studentName: '',
    department: '',
    email: '',
    mobile: '',
    marks: 0
  };

  message = '';
  error = '';
  saving = false;

  constructor(
    private studentService: StudentService,
    private cdr: ChangeDetectorRef
  ) {}

  onSubmit(form: NgForm): void {

    if (form.invalid || this.saving) return;

    this.message = '';
    this.error = '';
    this.saving = true;

    const { mobile, ...studentData } = this.student;

    this.studentService.addStudent(studentData).subscribe({
      next: () => {
        this.message = 'Student registered successfully!';
        this.saving = false;
        form.resetForm({ marks: 0 });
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