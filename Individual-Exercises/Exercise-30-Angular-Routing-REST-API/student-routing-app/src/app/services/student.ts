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

  getStudents(): Observable<StudentRecord[]> {
    return this.http.get<StudentRecord[]>(this.apiUrl);
  }

  getStudentById(id: number): Observable<StudentRecord> {
    return this.http.get<StudentRecord>(
      `${this.apiUrl}/${id}`
    );
  }

  addStudent(student: StudentRecord): Observable<StudentRecord> {
    return this.http.post<StudentRecord>(
      this.apiUrl, student
    );
  }

  updateStudent(
    id: number,
    student: StudentRecord
  ): Observable<StudentRecord> {
    return this.http.put<StudentRecord>(
      `${this.apiUrl}/${id}`, student
    );
  }

  deleteStudent(id: number): Observable<unknown> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { responseType: 'text' }
    );
  }
}