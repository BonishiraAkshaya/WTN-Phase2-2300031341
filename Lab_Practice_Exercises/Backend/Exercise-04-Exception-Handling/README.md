# Exercise 04 - Exception Handling and Validation

## Objective

To implement custom exception handling and input validation
in a Spring Boot Student Management application.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- Hibernate
- Jakarta Bean Validation
- MySQL
- Maven
- Postman

## Implementation

- Implemented student CRUD operations.
- Created StudentNotFoundException.
- Created DuplicateStudentException.
- Created InvalidMarksException.
- Implemented global exception handling using
  @ControllerAdvice and @ExceptionHandler.
- Implemented input validation using @Valid.

## Validation Rules

- Student name cannot be empty.
- Email must be valid and unique.
- Marks must be between 0 and 100.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /students | Create student |
| GET | /students | Get all students |
| GET | /students/{id} | Get student by ID |
| PUT | /students/{id} | Update student |
| DELETE | /students/{id} | Delete student |
| PATCH | /students/{id}/marks?marks=98 | Update marks |

## Exception Handling

| Exception | HTTP Status |
|-----------|-------------|
| StudentNotFoundException | 404 Not Found |
| DuplicateStudentException | 409 Conflict |
| InvalidMarksException | 400 Bad Request |
| Validation Errors | 400 Bad Request |

## Database Configuration

- Database: wtn_exception_db
- Table: students
- Server Port: 8083
- Password: Configured using DB_PASSWORD environment variable.

## Output

REST APIs were tested using Postman.
Database changes were verified using MySQL Workbench.
Testing screenshots are included in the screenshots folder.

## Conclusion

Successfully implemented custom exception handling,
global exception handling and REST API validation.
