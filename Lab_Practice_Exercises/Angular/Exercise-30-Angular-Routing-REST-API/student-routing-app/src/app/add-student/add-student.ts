import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  StudentService,
  StudentRecord
} from '../services/student';

@Component({
  selector: 'app-add-student',
  imports: [FormsModule, RouterLink],
  templateUrl: './add-student.html',
  styleUrl: './add-student.css'
})
export class AddStudent {

  student: StudentRecord = {
    studentName: '',
    department: '',
    email: '',
    marks: 0
  };

  error = '';
  saving = false;

  constructor(
    private studentService: StudentService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  saveStudent(): void {

    this.saving = true;
    this.error = '';

    this.studentService.addStudent(this.student).subscribe({
      next: () => {
        this.router.navigate(['/students']);
      },
      error: () => {
        this.error = 'Unable to add student. Please try again.';
        this.saving = false;
        this.cdr.markForCheck();
      }
    });
  }
}