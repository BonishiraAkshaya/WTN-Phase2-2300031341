import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  StudentService,
  StudentRecord
} from '../services/student';

@Component({
  selector: 'app-student',
  imports: [FormsModule],
  templateUrl: './student.html',
  styleUrl: './student.css'
})
export class Student implements OnInit {

  students: StudentRecord[] = [];

  student: StudentRecord = {
    id: 0,
    name: '',
    department: '',
    marks: 0
  };

  isEditing = false;
  message = '';

  constructor(private studentService: StudentService) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.students = this.studentService.getStudents();
  }

  saveStudent(): void {

    if (
      this.student.id <= 0 ||
      !this.student.name.trim() ||
      !this.student.department ||
      this.student.marks < 0 ||
      this.student.marks > 100
    ) {
      this.message = 'Please enter valid student details.';
      return;
    }

    if (this.isEditing) {
      this.studentService.updateStudent(this.student);
      this.message = 'Student updated successfully.';
    } else {

      if (this.students.some(s => s.id === this.student.id)) {
        this.message = 'Student ID already exists.';
        return;
      }

      this.studentService.addStudent(this.student);
      this.message = 'Student added successfully.';
    }

    this.loadStudents();
    this.resetForm();
  }

  editStudent(student: StudentRecord): void {
    this.student = { ...student };
    this.isEditing = true;
    this.message = '';
  }

  deleteStudent(id: number): void {
    this.studentService.deleteStudent(id);
    this.loadStudents();
    this.resetForm();
    this.message = 'Student deleted successfully.';
  }

  resetForm(): void {
    this.student = {
      id: 0,
      name: '',
      department: '',
      marks: 0
    };

    this.isEditing = false;
  }
}