# Exercise 29 – Angular Services and Dependency Injection

## Objective

To understand Angular services and dependency injection by implementing student CRUD operations using a separate service.

## Technologies Used

- Angular
- TypeScript
- HTML and CSS
- FormsModule
- Node.js and npm

## Student Service

Created a StudentService to manage student records and perform CRUD operations. The service is injected into the Student Component using constructor-based dependency injection.

## CRUD Operations

| Method | Purpose |
|---|---|
| getStudents() | Retrieves student records |
| addStudent() | Adds a new student |
| updateStudent() | Updates existing student details |
| deleteStudent() | Deletes a student record |

## Concepts Implemented

- Angular services
- @Injectable decorator
- Dependency injection
- Constructor injection
- Application-wide service using providedIn: root
- Separation of business logic and user interface
- Two-way data binding
- Form validation

## Features Implemented

- Display student records.
- Add new students.
- Update existing student details.
- Delete student records.
- Validate duplicate student IDs.
- Display operation messages.
- Reset student form.

## Data Storage

Student records are maintained in memory using StudentService. Changes are reset when the application is refreshed.

## Execution Steps

```bash
cd student-service-app
npm install
ng serve --port 4205 -o
```

Application URL: http://localhost:4205

## Screenshots

The screenshots folder contains application setup, student records, CRUD operations and duplicate ID validation outputs.

## Conclusion

Implemented Angular services and dependency injection successfully. Separated student data management from the user interface and demonstrated CRUD operations using an in-memory service.