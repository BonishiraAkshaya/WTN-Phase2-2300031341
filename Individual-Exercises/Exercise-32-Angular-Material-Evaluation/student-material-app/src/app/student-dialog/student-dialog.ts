import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogModule
} from '@angular/material/dialog';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { StudentRecord } from '../services/student';

@Component({
  selector: 'app-student-dialog',
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './student-dialog.html',
  styleUrl: './student-dialog.css'
})
export class StudentDialog {

  student: StudentRecord;
  isEdit: boolean;

  constructor(
    private dialogRef: MatDialogRef<StudentDialog>,
    @Inject(MAT_DIALOG_DATA) public data: StudentRecord | null
  ) {

    this.isEdit = !!data;

    this.student = data
      ? { ...data }
      : {
          studentName: '',
          department: '',
          email: '',
          marks: 0
        };
  }

  save(): void {
    this.dialogRef.close(this.student);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}