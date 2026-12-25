
# Exercise 06 - OpenAPI and Swagger

## Objective
To document and test Student Management REST APIs using
Springdoc OpenAPI and Swagger UI.

## Technologies Used
- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- Springdoc OpenAPI
- Swagger UI
- Maven

## Implementation
- Implemented student CRUD operations.
- Integrated Swagger UI with Spring Boot.
- Configured OpenAPI documentation.
- Added API descriptions and response codes.
- Documented request parameters and student schema.
- Implemented input validation and exception handling.
- Tested REST APIs directly using Swagger UI.

## API Endpoints

| Method | Endpoint | Description | Success Code |
|--------|----------|-------------|--------------|
| POST | /students | Add student | 201 |
| GET | /students | Get all students | 200 |
| GET | /students/{id} | Get student by ID | 200 |
| PUT | /students/{id} | Update student | 200 |
| DELETE | /students/{id} | Delete student | 200 |

## Database Configuration
- Database: wtn_swagger_db
- Table: students
- Server Port: 8085

## API Documentation
- Swagger UI: http://localhost:8085/swagger-ui.html
- OpenAPI JSON: http://localhost:8085/v3/api-docs

## Screenshots
API documentation and testing screenshots are available
in the Screenshots folder.

## Conclusion
Implemented REST API documentation using OpenAPI and
Swagger UI and tested student CRUD operations.
