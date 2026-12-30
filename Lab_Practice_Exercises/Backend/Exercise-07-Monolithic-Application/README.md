# Exercise 07 – Monolithic Student Management Application

## Objective

To develop a monolithic Student Management application using Spring Boot and understand the dependencies between different modules.

## Technologies Used

- Java 21
- Spring Boot 4.0.11
- Spring Data JPA
- Hibernate
- MySQL
- Maven
- Postman

## Modules Implemented

1. Department Module – Manages department information.
2. Student Module – Manages student information.
3. Course Module – Manages course details.
4. Marks Module – Manages student marks for different courses.

## Monolithic Architecture

```mermaid
flowchart TD
    A[Client - Postman]

    subgraph B[Spring Boot Monolithic Application - Port 8086]
        C[REST Controllers]
        D[Department Service]
        E[Student Service]
        F[Course Service]
        G[Marks Service]
        H[JPA Repository Layer]

        C --> D
        C --> E
        C --> F
        C --> G

        E --> D
        G --> E
        G --> F

        D --> H
        E --> H
        F --> H
        G --> H
    end

    A --> C
    H --> I[(MySQL - wtn_monolith_db)]
```

All four modules are developed and deployed within a single Spring Boot application. They communicate through internal Java method calls and share a common MySQL database.

## Module Dependencies

| Module | Dependency | Reason |
|---|---|---|
| Department | None | Manages department details independently |
| Course | None | Manages course details independently |
| Student | Department | Each student belongs to a department |
| Marks | Student and Course | Marks are assigned to a student for a particular course |

## Database Relationships

- Department to Student – One-to-Many
- Student to Marks – One-to-Many
- Course to Marks – One-to-Many

The relationships are maintained using foreign keys in MySQL and JPA entity mappings.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /departments | Create department |
| GET | /departments | Retrieve all departments |
| POST | /courses | Create course |
| GET | /courses | Retrieve all courses |
| POST | /students?departmentId=1 | Create student |
| GET | /students | Retrieve all students |
| GET | /students/1 | Retrieve student by ID |
| POST | /marks?studentId=1&courseId=1&score=95 | Assign marks |
| GET | /marks | Retrieve all marks |

## Monolithic vs Microservices Architecture

| Feature | Monolithic | Microservices |
|---|---|---|
| Application structure | Single application | Multiple independent services |
| Deployment | Deployed together | Independently deployed |
| Database | Shared database in this implementation | Typically separate databases |
| Communication | Internal method calls | REST APIs or messaging |
| Scalability | Entire application is scaled | Individual services can be scaled |
| Maintenance | Becomes difficult as application grows | Services can be maintained separately |
| Failure impact | Can affect the entire application | Can be isolated to individual services |
| Complexity | Easier to develop initially | More infrastructure and coordination required |

## Steps to Run

1. Create a MySQL database named `wtn_monolith_db`.
2. Configure the database username in application.properties.
3. Set the DB_PASSWORD environment variable.
4. Run the Spring Boot application.
5. Open Postman and test the REST API endpoints.

Base URL: http://localhost:8086

## Testing

The REST APIs were tested using Postman.

- Department and course creation returned 201 Created.
- Student creation with department information returned 201 Created.
- Marks creation with student and course information returned 201 Created.
- GET requests returned 200 OK.
- Module relationships were verified through nested JSON responses.

The testing screenshots are included in the project.

## Observation

All four modules communicate within the same application and use a common database. The Student module depends on the Department module, while the Marks module depends on both Student and Course modules.

## Conclusion

Successfully developed a monolithic Student Management application using Spring Boot and MySQL. This exercise helped in understanding module dependencies, database relationships, REST API development and the differences between monolithic and microservices architectures.
