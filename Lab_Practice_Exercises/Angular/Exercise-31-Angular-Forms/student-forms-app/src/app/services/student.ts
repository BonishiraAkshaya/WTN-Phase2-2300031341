import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StudentRecord {
  studentId?: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
}

@Injectable({
  providedIn: 'root'
})
export class StudentService {

  private apiUrl = 'http://localhost:8081/students';

  constructor(private http: HttpClient) {}

  addStudent(student: StudentRecord): Observable<StudentRecord> {
    return this.http.post<StudentRecord>(
      this.apiUrl, student
    );
  }
}