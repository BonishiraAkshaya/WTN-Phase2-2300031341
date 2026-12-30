import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  StudentService,
  StudentRecord
} from '../services/student';

@Component({
  selector: 'app-student-list',
  imports: [RouterLink],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList implements OnInit {

  students: StudentRecord[] = [];
  loading = true;
  error = '';
  message = '';

  constructor(
    private studentService: StudentService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading = true;
    this.error = '';

    this.studentService.getStudents().subscribe({
      next: (data) => {
        this.students = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Unable to load student records.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  deleteStudent(id: number): void {

    if (!confirm('Are you sure you want to delete this student?')) {
      return;
    }

    this.studentService.deleteStudent(id).subscribe({
      next: () => {
        this.message = 'Student deleted successfully.';
        this.loadStudents();
      },
      error: () => {
        this.error = 'Failed to delete student.';
        this.cdr.markForCheck();
      }
    });
  }
}