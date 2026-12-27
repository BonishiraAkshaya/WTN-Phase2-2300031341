import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList {

  selectedDepartment: string = 'All';

  students = [
    {
      id: 101, name: 'Akshaya', department: 'CSE',
      email: 'AKSHAYA@EXAMPLE.COM', marks: 92.5,
      joiningDate: '2023-07-10', fee: 75000
    },
    {
      id: 102, name: 'Priya', department: 'ECE',
      email: 'PRIYA@EXAMPLE.COM', marks: 85.75,
      joiningDate: '2023-07-12', fee: 70000
    },
    {
      id: 103, name: 'Rahul', department: 'CSE',
      email: 'RAHUL@EXAMPLE.COM', marks: 35.5,
      joiningDate: '2023-07-15', fee: 75000
    },
    {
      id: 104, name: 'Sneha', department: 'IT',
      email: 'SNEHA@EXAMPLE.COM', marks: 95.25,
      joiningDate: '2023-07-18', fee: 72000
    }
  ];

  get filteredStudents() {
    if (this.selectedDepartment === 'All') {
      return this.students;
    }

    return this.students.filter(
      student => student.department === this.selectedDepartment
    );
  }
}