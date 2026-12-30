# Exercise 32 – Angular Material and Evaluation

## Objective

To develop a responsive Student Management Dashboard using Angular Material and integrate it with a Spring Boot REST API and MySQL database.

## Technologies Used

- Angular
- Angular Material
- TypeScript
- HTML and CSS
- Spring Boot
- REST API
- MySQL

## Features Implemented

- Angular Material toolbar and sidenav
- Dashboard with student statistics
- Material table for displaying student records
- Searching and filtering
- Column sorting
- Pagination
- Add and edit student using MatDialog
- Delete student with confirmation
- Form validation
- Success and error notifications using MatSnackBar
- Responsive dashboard layout
- Backend integration using HttpClient

## Backend Integration

The application uses the existing Spring Boot backend developed in Exercise 22.

| Method | Endpoint | Operation |
|---|---|---|
| GET | /students | Retrieve all students |
| POST | /students | Add student |
| PUT | /students/{id} | Update student |
| DELETE | /students/{id} | Delete student |

Backend URL: http://localhost:8081/students

Frontend URL: http://localhost:4208

## Steps to Run

1. Start the Spring Boot backend from Exercise 22.
2. Open the Angular project directory.
3. Run `npm install` to install dependencies.
4. Run `ng serve --port 4208`.
5. Open http://localhost:4208 in the browser.

## Screenshots

The screenshots folder contains the outputs of the dashboard, searching, sorting, pagination, dialogs and CRUD operations.

## Learning Outcome

Through this exercise, I learned how to use Angular Material components to build a responsive user interface, integrate REST APIs, perform CRUD operations and display user-friendly notifications.

## Conclusion

The Student Management Dashboard was developed using Angular Material and integrated with the Spring Boot backend for managing student records.