# Exercise 30 – Angular Routing and REST API Integration

## Objective

To implement Angular routing, dynamic navigation and REST API integration with Spring Boot and MySQL.

## Technologies Used

- Angular
- TypeScript
- HTML and CSS
- Angular HttpClient
- Spring Boot
- Spring Data JPA
- MySQL
- Postman

## Routes Implemented

| Route | Purpose |
|---|---|
| /home | Displays the home page |
| /students | Displays all student records |
| /students/:id | Displays and updates individual student details |
| /add-student | Adds a new student |

## REST API Endpoints

| Method | Endpoint | Operation |
|---|---|---|
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| POST | /students | Add a student |
| PUT | /students/{id} | Update student details |
| DELETE | /students/{id} | Delete a student |

## Concepts Implemented

- Angular RouterLink and RouterOutlet
- Dynamic routing using ActivatedRoute
- HttpClient and Observables
- Services and dependency injection
- REST API integration
- CRUD operations
- Loading and error handling
- Form validation
- CORS configuration

## Backend Integration

The Spring Boot backend developed in Exercise 22 is reused for this exercise. CORS configuration allows both React and Angular applications to access the backend.

Student records are stored permanently in the MySQL database.

## Execution Steps

### Backend

Open the backend folder inside Exercise-22-React-Backend-Integration.

Configure the DB_PASSWORD environment variable with the MySQL password and execute:

```cmd
mvnw.cmd spring-boot:run
```

Backend URL: http://localhost:8081/students

### Frontend

```cmd
cd student-routing-app
npm install
ng serve --port 4206 -o
```

Frontend URL: http://localhost:4206

## Screenshots

The screenshots folder contains routing, API verification, student records, CRUD operations and error handling outputs.

## Conclusion

Implemented Angular routing and REST API integration with Spring Boot and MySQL. The application supports student management operations through a database-connected Angular interface.