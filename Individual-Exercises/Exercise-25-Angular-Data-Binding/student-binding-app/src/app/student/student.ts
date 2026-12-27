import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student',
  imports: [FormsModule],
  templateUrl: './student.html',
  styleUrl: './student.css'
})
export class Student {

  studentId: number = 101;
  studentName: string = 'Akshaya';
  department: string = 'CSE';
  marks: number = 92;

  isDisabled: boolean = true;
  message: string = '';

  enableEditing(): void {
    this.isDisabled = false;
    this.message = 'Editing enabled';
  }

  saveDetails(): void {
    this.isDisabled = true;
    this.message = 'Student details updated successfully!';
  }

  resetDetails(): void {
    this.studentName = 'Akshaya';
    this.department = 'CSE';
    this.marks = 92;
    this.isDisabled = true;
    this.message = 'Student details reset successfully!';
  }
}