import { Injectable } from '@angular/core';

export interface StudentRecord {
  id: number;
  name: string;
  department: string;
  marks: number;
}

@Injectable({
  providedIn: 'root'
})
export class StudentService {

  private students: StudentRecord[] = [
    { id: 101, name: 'Akshaya', department: 'CSE', marks: 92 },
    { id: 102, name: 'Priya', department: 'ECE', marks: 85 },
    { id: 103, name: 'Rahul', department: 'IT', marks: 78 }
  ];

  getStudents(): StudentRecord[] {
    return [...this.students];
  }

  addStudent(student: StudentRecord): void {
    this.students.push({ ...student });
  }

  updateStudent(student: StudentRecord): void {
    const index = this.students.findIndex(
      s => s.id === student.id
    );

    if (index !== -1) {
      this.students[index] = { ...student };
    }
  }

  deleteStudent(id: number): void {
    this.students = this.students.filter(
      student => student.id !== id
    );
  }
}