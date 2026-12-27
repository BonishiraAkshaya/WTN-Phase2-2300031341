import { Routes } from '@angular/router';
import { Home } from './home/home';
import { StudentList } from './student-list/student-list';
import { StudentDetails } from './student-details/student-details';
import { AddStudent } from './add-student/add-student';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'students', component: StudentList },
  { path: 'students/:id', component: StudentDetails },
  { path: 'add-student', component: AddStudent },
  { path: '**', redirectTo: 'home' }
];