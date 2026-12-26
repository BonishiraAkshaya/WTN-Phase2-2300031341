# Exercise 08 – Monolith to Microservices

## Objective

To convert the Student Management monolithic application into three independent microservices using Spring Boot and MySQL.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- Maven
- Postman

## Microservices

| Service | Port | Database |
|---|---|---|
| Student Service | 8081 | wtn_student_service_db |
| Course Service | 8082 | wtn_course_service_db |
| Marks Service | 8083 | wtn_marks_service_db |

## Architecture

```mermaid
graph TD
    A[Postman] --> B[Student Service - 8081]
    A --> C[Course Service - 8082]
    A --> D[Marks Service - 8083]
    B --> E[(Student Database)]
    C --> F[(Course Database)]
    D --> G[(Marks Database)]
```

## API Endpoints

### Student Service

| Method | Endpoint | Description |
|---|---|---|
| POST | /departments | Create department |
| GET | /departments | Retrieve departments |
| POST | /students?departmentId=1 | Create student |
| GET | /students | Retrieve all students |
| GET | /students/1 | Retrieve student by ID |

### Course Service

| Method | Endpoint | Description |
|---|---|---|
| POST | /courses | Create course |
| GET | /courses | Retrieve all courses |
| GET | /courses/1 | Retrieve course by ID |

### Marks Service

| Method | Endpoint | Description |
|---|---|---|
| POST | /marks?studentId=1&courseId=1&score=95 | Add marks |
| GET | /marks | Retrieve all marks |
| GET | /marks/1 | Retrieve marks by ID |

## Database Setup

```sql
CREATE DATABASE IF NOT EXISTS wtn_student_service_db;
CREATE DATABASE IF NOT EXISTS wtn_course_service_db;
CREATE DATABASE IF NOT EXISTS wtn_marks_service_db;
```

## How to Run

1. Start the MySQL server.
2. Create the required databases.
3. Configure the database username and DB_PASSWORD environment variable.
4. Run each Spring Boot application independently.
5. Test the REST APIs using Postman.

## Monolith vs Microservices

| Monolith | Microservices |
|---|---|
| Single application | Multiple independent applications |
| Shared database | Separate databases |
| Single deployment | Independent deployments |
| Tightly coupled modules | Loosely coupled services |
| Application-level scaling | Individual service scaling |

## Testing

The REST APIs were tested independently using Postman. Successful creation, retrieval and invalid marks validation were verified.

## Current Limitations

Marks Service stores student and course reference IDs without validating their existence in the other services. Service discovery and inter-service communication will be implemented in the upcoming exercises.

## Conclusion

The monolithic application was successfully separated into three independent microservices. Each service runs on a different port and maintains its own database, allowing independent development and deployment.