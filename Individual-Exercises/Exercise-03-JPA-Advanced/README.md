# Exercise 03 - Advanced Spring Data JPA

## Objective

To implement pagination, sorting and filtering using Spring Data JPA
and retrieve student records from a MySQL database.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- Hibernate
- MySQL
- Maven
- Postman

## Implementation

- Created a Student entity with student ID, name, department,
  email and marks.
- Created a StudentRepository using JpaRepository.
- Implemented REST APIs using StudentController.
- Implemented pagination using PageRequest.
- Implemented ascending and descending sorting using Sort.
- Implemented department filtering using a derived query method.
- Tested the REST APIs using Postman.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /students | Add a student |
| GET | /students | Get all students |
| GET | /students/pagination?page=0&size=2 | Retrieve paginated records |
| GET | /students/sort?field=marks&direction=asc | Sort marks in ascending order |
| GET | /students/sort?field=marks&direction=desc | Sort marks in descending order |
| GET | /students/sort?field=studentName&direction=asc | Sort students by name |
| GET | /students/department/CSE | Filter students by department |

## Database Configuration

- Database: wtn_jpa_advanced
- Table: students
- Server Port: 8082
- Database password configured using the DB_PASSWORD environment variable.

## Output

The application was tested with five student records.
Pagination returned three pages with two records per page,
except for the last page, which contained one record.

Sorting and department filtering were tested using Postman.

## Conclusion

Successfully implemented advanced Spring Data JPA operations
such as pagination, sorting and filtering and verified the
results using Postman and MySQL.