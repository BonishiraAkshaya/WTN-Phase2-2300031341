# Exercise 31 – Angular Forms

## Objective

To implement template-driven and reactive forms in Angular with input validation and backend integration.

## Technologies Used

- Angular
- TypeScript
- HTML and CSS
- Spring Boot
- MySQL
- Postman

## Concepts Implemented

### Template-Driven Forms

- FormsModule
- ngModel and two-way data binding
- NgForm
- Form submission
- Input validation

### Reactive Forms

- ReactiveFormsModule
- FormGroup
- FormControl
- Validators
- Form submission and reset

## Validation Rules

| Field | Validation |
|---|---|
| Student Name | Required, minimum 3 characters |
| Department | Required |
| Email | Required, valid email format |
| Mobile Number | Required, 10-digit pattern |
| Marks | Required, between 0 and 100 |

## Application Routes

| Route | Description |
|---|---|
| /template-form | Template-driven registration form |
| /reactive-form | Reactive registration form |

## Backend Integration

The Spring Boot backend from Exercise 22 is reused for student registration. Angular HttpClient sends student details to the REST API.

API endpoint: POST http://localhost:8081/students

Student records are stored in MySQL. Mobile number validation is demonstrated on the frontend only.

## Execution Steps

### Backend

Navigate to the Exercise 22 backend folder, configure the DB_PASSWORD environment variable and run:

```cmd
mvnw.cmd spring-boot:run
```

### Frontend

```cmd
cd student-forms-app
npm install
ng serve --port 4207 -o
```

Application URL: http://localhost:4207

## Screenshots

The screenshots folder contains form interfaces, validation messages, successful submissions, REST API verification and database verification.

## Conclusion

Implemented template-driven and reactive forms with input validation, error handling and REST API integration. Both forms support student registration through the Spring Boot backend.