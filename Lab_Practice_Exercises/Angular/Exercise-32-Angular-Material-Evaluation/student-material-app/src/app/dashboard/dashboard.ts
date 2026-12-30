import {
  Component, OnInit, AfterViewInit,
  ViewChild, ChangeDetectorRef
} from '@angular/core';

import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { StudentDialog } from '../student-dialog/student-dialog';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import {
  StudentService,
  StudentRecord
} from '../services/student';

@Component({
  selector: 'app-dashboard',
  imports: [
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit, AfterViewInit {

  displayedColumns = [
    'studentId',
    'studentName',
    'department',
    'email',
    'marks',
    'actions'
  ];

  dataSource = new MatTableDataSource<StudentRecord>([]);

  totalStudents = 0;
  averageMarks = 0;
  totalDepartments = 0;
  error = '';
  loading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private studentService: StudentService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  // Load student records from the backend
  loadStudents(): void {

    this.loading = true;
    this.error = '';

    this.studentService.getStudents().subscribe({

      next: (students) => {

        this.dataSource.data = students;
        this.totalStudents = students.length;

        this.averageMarks = students.length
          ? Math.round(
              students.reduce(
                (sum, student) => sum + student.marks, 0
              ) / students.length
            )
          : 0;

        this.totalDepartments = new Set(
          students.map(student => student.department)
        ).size;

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

  // Search student records
  applyFilter(event: Event): void {

    const value = (event.target as HTMLInputElement).value;

    this.dataSource.filter = value.trim().toLowerCase();

    this.dataSource.paginator?.firstPage();
  }

  // Open dialog for adding or editing a student
  openStudentDialog(student?: StudentRecord): void {

    const dialogRef = this.dialog.open(StudentDialog, {
      width: '500px',
      maxWidth: '95vw',
      data: student || null
    });

    dialogRef.afterClosed().subscribe(
      (result: StudentRecord | undefined) => {

        if (!result) return;

        const request = student?.studentId != null
          ? this.studentService.updateStudent(
              student.studentId, result
            )
          : this.studentService.addStudent(result);

        request.subscribe({

          next: () => {

            this.snackBar.open(
              student
                ? 'Student updated successfully!'
                : 'Student added successfully!',
              'Close',
              { duration: 3000 }
            );

            this.loadStudents();
          },

          error: () => {

            this.snackBar.open(
              'Operation failed. Please check the details.',
              'Close',
              { duration: 3000 }
            );

          }

        });
      }
    );
  }

  // Delete a student record
  deleteStudent(id: number): void {

    if (!confirm('Are you sure you want to delete this student?')) {
      return;
    }

    this.studentService.deleteStudent(id).subscribe({

      next: () => {

        this.snackBar.open(
          'Student deleted successfully!',
          'Close',
          { duration: 3000 }
        );

        this.loadStudents();
      },

      error: () => {

        this.snackBar.open(
          'Unable to delete student.',
          'Close',
          { duration: 3000 }
        );

      }

    });
  }
}