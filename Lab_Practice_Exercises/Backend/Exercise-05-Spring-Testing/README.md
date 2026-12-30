# Exercise 05 - Spring Boot Testing

## Objective
To implement and test a Student Management REST API using
JUnit, Mockito and MockMvc.

## Technologies Used
- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- JUnit 5
- Mockito
- MockMvc
- Maven

## Implementation
- Implemented student CRUD operations.
- Created a separate service layer for business logic.
- Implemented custom exceptions and global exception handling.
- Added input validation.
- Tested service methods using JUnit and Mockito.
- Tested REST API endpoints using MockMvc.

## Unit Testing
Implemented seven test cases:
- Add student
- Retrieve all students
- Retrieve student by ID
- Student not found
- Delete student
- Duplicate student
- Invalid marks

## Controller Testing
Implemented eight MockMvc test cases:
- Create student
- Retrieve all students
- Retrieve student by ID
- Student not found
- Update student
- Delete student
- Duplicate student
- Invalid student name

## Database Configuration
- Database: wtn_testing_db
- Table: students
- Server Port: 8084

## Test Results

| Testing Type | Tests | Passed | Failed |
|---|---|---|---|
| JUnit and Mockito | 7 | 7 | 0 |
| MockMvc | 8 | 8 | 0 |
| Total | 15 | 15 | 0 |

## Screenshots
Test execution screenshots are available in the Screenshots folder.

## Conclusion
Successfully implemented service-layer unit testing and
REST API controller testing. All 15 test cases passed
without any errors or failures.