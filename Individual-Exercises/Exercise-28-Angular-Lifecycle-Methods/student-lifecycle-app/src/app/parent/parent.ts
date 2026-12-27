import { Component } from '@angular/core';
import { Student } from '../student/student';

@Component({
  selector: 'app-parent',
  imports: [Student],
  templateUrl: './parent.html',
  styleUrl: './parent.css'
})
export class Parent {

  studentName: string = 'Akshaya';

  showStudent: boolean = true;

  changeStudent() {
    this.studentName =
      this.studentName === 'Akshaya' ? 'Priya' : 'Akshaya';
  }

  toggleStudent() {
    this.showStudent = !this.showStudent;
  }
}