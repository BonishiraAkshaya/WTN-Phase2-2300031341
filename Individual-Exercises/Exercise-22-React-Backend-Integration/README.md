# Exercise 22 – ReactJS Evaluation and Backend Integration

## Objective

To develop a full-stack Student Management System by integrating ReactJS with Spring Boot REST APIs and a MySQL database.

## Technologies Used

- ReactJS
- JavaScript
- Axios
- HTML and CSS
- Spring Boot
- Spring Data JPA
- MySQL
- Maven

## Features Implemented

- Student registration
- Display student records
- Update student details
- Delete student records
- Search students by name, department and email
- Form validation
- Loading state
- Error handling
- Success notifications

## REST API Endpoints

| Method | Endpoint | Operation |
|---|---|---|
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| POST | /students | Register a student |
| PUT | /students/{id} | Update student details |
| DELETE | /students/{id} | Delete a student |

## Backend Integration

The React frontend communicates with Spring Boot REST APIs using Axios. Spring Data JPA is used to perform database operations in MySQL. CORS is configured to allow communication between the frontend and backend.

## Execution Steps

### Backend

Open the backend directory, configure the MySQL database and set the DB_PASSWORD environment variable.

Run:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend URL: http://localhost:8081/students

### Frontend

Open the student-management-app directory and run:

```bash
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## Database

- Database: wtn_studentdb
- Database server: MySQL
- Port: 3306

## Screenshots

The screenshots folder contains the application outputs and testing results.

## Conclusion

Developed a full-stack Student Management System using ReactJS, Spring Boot and MySQL. The application supports CRUD operations, student search, form validation, loading states and error handling.