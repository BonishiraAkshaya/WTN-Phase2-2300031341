import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  StudentService,
  StudentRecord
} from '../services/student';

@Component({
  selector: 'app-student-details',
  imports: [FormsModule, RouterLink],
  templateUrl: './student-details.html',
  styleUrl: './student-details.css'
})
export class StudentDetails implements OnInit {

  student: StudentRecord | null = null;
  studentId = 0;
  loading = true;
  isEditing = false;
  saving = false;
  error = '';
  message = '';

  constructor(
    private route: ActivatedRoute,
    private studentService: StudentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.studentId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    this.loadStudent();
  }

  loadStudent(): void {
    this.loading = true;
    this.error = '';

    this.studentService.getStudentById(this.studentId).subscribe({
      next: (data) => {
        this.student = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Student not found or server unavailable.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  editStudent(): void {
    this.isEditing = true;
    this.message = '';
    this.error = '';
  }

  updateStudent(): void {

    if (!this.student || this.saving) return;

    this.saving = true;
    this.error = '';

    this.studentService.updateStudent(
      this.studentId, this.student
    ).subscribe({
      next: (data) => {
        this.student = data;
        this.isEditing = false;
        this.saving = false;
        this.message = 'Student updated successfully.';
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Unable to update student.';
        this.saving = false;
        this.cdr.markForCheck();
      }
    });
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.loadStudent();
  }
}