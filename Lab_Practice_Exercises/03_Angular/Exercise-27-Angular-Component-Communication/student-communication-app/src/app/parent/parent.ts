import { Component } from '@angular/core';
import { StudentCard } from '../student-card/student-card';

@Component({
  selector: 'app-parent',
  imports: [StudentCard],
  templateUrl: './parent.html',
  styleUrl: './parent.css'
})
export class Parent {

  selectedStudent: string = '';

  students = [
    { id: 101, name: 'Akshaya', department: 'CSE', marks: 92 },
    { id: 102, name: 'Priya', department: 'ECE', marks: 85 },
    { id: 103, name: 'Rahul', department: 'IT', marks: 78 },
    { id: 104, name: 'Sneha', department: 'CSE', marks: 95 }
  ];

  onStudentSelected(name: string) {
    this.selectedStudent = name;
  }
}