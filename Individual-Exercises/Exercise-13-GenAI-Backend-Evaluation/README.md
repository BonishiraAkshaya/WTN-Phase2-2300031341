# Exercise 13 – GenAI and Backend Evaluation

## Project Overview

This project implements a microservices-based Student Management System using Spring Boot and Spring Cloud. It integrates service discovery, API Gateway, inter-service communication, circuit breaker, Apache Kafka, Swagger and automated unit testing.

Generative AI was used to assist in backend testing, exception analysis, SQL verification and code review.

## Technologies Used

- Java 21
- Spring Boot 4.0.11
- Spring Cloud 2025.1.6
- Spring Data JPA
- MySQL
- Netflix Eureka
- Spring Cloud Gateway
- OpenFeign
- Spring Cloud LoadBalancer
- Resilience4J
- Apache Kafka
- Docker
- Swagger and OpenAPI
- JUnit 5 and Mockito
- Postman
- Git and GitHub

## System Architecture

```mermaid
flowchart TD
    A[Client / Postman] --> B[API Gateway - 8080]

    B --> C[Student Service - 8081]
    B --> D[Course Service - 8082]
    B --> E[Marks Service - 8083]

    B -. Service Discovery .-> F[Eureka Server - 8761]
    C -. Registration .-> F
    D -. Registration .-> F
    E -. Registration .-> F

    C --> G[(Student Database)]
    D --> H[(Course Database)]
    E --> I[(Marks Database)]

    C --> J[OpenFeign / Resilience4J]
    J --> D
    C --> L[LoadBalancer]
    L --> D

    C --> K[Kafka - student-events]
    K --> E
```

## Application Ports

| Application | Port |
|---|---|
| Eureka Server | 8761 |
| API Gateway | 8080 |
| Student Service | 8081 |
| Course Service | 8082 |
| Marks Service | 8083 |
| Kafka | 9092 |
| MySQL | 3306 |

## Project Structure

```text
Exercise-13-GenAI-Backend-Evaluation/
├── api-gateway/
├── course-service/
├── eureka-server/
├── marks-service/
├── student-service/
├── database/
│   ├── database_setup.sql
│   └── database_verification.sql
├── documentation/
│   └── GenAI_Backend_Evaluation.md
├── postman/
│   └── WTN_Exercise_13.postman_collection.json
├── screenshots/
└── README.md
```

## Database Configuration

Each microservice maintains its own MySQL database.

| Service | Database |
|---|---|
| Student Service | wtn_student_service_db |
| Course Service | wtn_course_service_db |
| Marks Service | wtn_marks_service_db |

Execute `database/database_setup.sql` in MySQL Workbench.

Configure the `DB_PASSWORD` environment variable with the local MySQL password for each database-connected service.

Hibernate creates the required tables based on the JPA entities.

## Kafka Configuration

Start Docker Desktop and execute the following commands for a fresh Kafka setup:

```bash
docker pull apache/kafka:4.0.0
docker run -d --name wtn-kafka -p 127.0.0.1:9092:9092 apache/kafka:4.0.0
docker exec wtn-kafka /opt/kafka/bin/kafka-topics.sh --create --if-not-exists --topic student-events --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1
```

If the Kafka container already exists, start it using:

```bash
docker start wtn-kafka
```

Student Service publishes student registration events to the `student-events` topic. Marks Service consumes these events.

## Steps to Run

1. Start MySQL Server.
2. Create the required databases.
3. Configure the DB_PASSWORD environment variable.
4. Start Docker and Kafka.
5. Import the five Maven projects into Spring Tool Suite.
6. Start Eureka Server.
7. Start Course Service.
8. Start Marks Service.
9. Start Student Service.
10. Start API Gateway.

Open the Eureka Dashboard:

http://localhost:8761

## Swagger API Documentation

| Service | Swagger URL |
|---|---|
| Student Service | http://localhost:8081/swagger-ui/index.html |
| Course Service | http://localhost:8082/swagger-ui/index.html |
| Marks Service | http://localhost:8083/swagger-ui/index.html |

Swagger provides interactive documentation for the REST APIs.

## API Gateway Verification

The following requests were executed successfully using Postman.

| Method | Endpoint | Actual Status |
|---|---|---|
| GET | /api/students | 200 OK |
| GET | /api/courses | 200 OK |
| GET | /api/marks | 200 OK |

Gateway base URL: http://localhost:8080

## Circuit Breaker

Resilience4J is integrated into Student Service to handle Course Service failures.

The circuit breaker supports three main states:

- CLOSED: Normal service communication.
- OPEN: Failed calls are blocked and a fallback response is returned.
- HALF_OPEN: Trial requests are allowed to check service recovery.

The failure and recovery scenarios were demonstrated in Exercise 11.

## Unit Testing Results

JUnit 5 and Mockito were used to test the service-layer business logic.

| Service | Total Tests | Passed | Errors | Failures |
|---|---|---|---|---|
| Student Service | 5 | 5 | 0 | 0 |
| Course Service | 4 | 4 | 0 | 0 |
| Marks Service | 7 | 7 | 0 | 0 |
| Total | 16 | 16 | 0 | 0 |

All 16 unit tests passed successfully.

## Database Verification Results

| Table | Records Verified |
|---|---|
| students | 3 |
| courses | 1 |
| marks | 1 |

SQL validation returned zero invalid marks records.

The verification queries are available in `database/database_verification.sql`.

## Postman Collection

The Postman collection contains 19 API requests covering:

- Student and Department APIs
- Course APIs
- Marks APIs
- API Gateway routing
- Inter-service communication
- Circuit Breaker failure testing

Import the collection from:

[Postman Collection](postman/WTN_Exercise_13.postman_collection.json)

Three Gateway requests were executed and verified in Exercise 13. The remaining requests are provided for additional testing.

POST requests create new records. Run the manual failure test separately after stopping Course Service and restart the service afterward.

## GenAI-Assisted Evaluation

Generative AI was used for:

- REST API test case preparation
- Exception analysis and debugging
- SQL query generation
- Service class review
- Improvement recommendations
- Documentation

Detailed evaluation is available in:

[GenAI Backend Evaluation](documentation/GenAI_Backend_Evaluation.md)

## Screenshots

Implementation and testing screenshots are available in the `screenshots` folder.

## Limitations and Future Improvements

- Introduce authentication and authorization.
- Improve exception handling and HTTP status codes.
- Verify cross-service student and course references.
- Introduce reliable Kafka event publishing.
- Expand automated integration test coverage.

## Conclusion

The project demonstrates a microservices-based backend using Spring Boot, Spring Cloud, Kafka and MySQL. All 16 service-level unit tests passed, all three Gateway API requests returned HTTP 200, and database validation identified no invalid marks.

Generative AI assisted in evaluating the backend and identifying future improvements.

## Developed By

Bonishira Akshaya

Wipro TalentNext – Java Full Stack Phase 2