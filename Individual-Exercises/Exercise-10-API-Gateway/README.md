
# Exercise 10 - Spring Cloud Gateway

## Objective

To implement an API Gateway that provides a single entry point for Student, Course and Marks microservices using Spring Cloud Gateway and Eureka service discovery.

## Technologies Used

- Java 21
- Spring Boot 4.0.11
- Spring Cloud
- Reactive Gateway
- Netflix Eureka
- Spring Cloud LoadBalancer
- Spring Data JPA
- MySQL
- Maven
- Postman

## Application Details

| Application | Port |
|---|---|
| API Gateway | 8080 |
| Student Service | 8081 |
| Course Service | 8082 |
| Marks Service | 8083 |
| Eureka Server | 8761 |

## Architecture

```mermaid
flowchart TD
    P[Postman / Client] --> G[API Gateway - 8080]

    G -->|/api/students| S[Student Service - 8081]
    G -->|/api/courses| C[Course Service - 8082]
    G -->|/api/marks| M[Marks Service - 8083]

    G -. Service Discovery .-> E[Eureka Server - 8761]
    S -. Registration .-> E
    C -. Registration .-> E
    M -. Registration .-> E

    S --> SD[(Student Database)]
    C --> CD[(Course Database)]
    M --> MD[(Marks Database)]
```

## Implementation

1. Created a Reactive API Gateway application.
2. Added Eureka Discovery Client and Cloud LoadBalancer dependencies.
3. Configured the Gateway to run on port 8080.
4. Registered the Gateway with Eureka Server.
5. Created GatewayConfig.java to configure service routes.
6. Used lb:// URIs for discovery-based routing.
7. Used stripPrefix(1) to remove the /api prefix before forwarding requests.
8. Tested Gateway endpoints using Postman.

## Gateway Routing

| Gateway Endpoint | Destination Service |
|---|---|
| /api/students/** | lb://student-service |
| /api/courses/** | lb://course-service |
| /api/marks/** | lb://marks-service |

## API Testing

| Method | Gateway URL | Expected Status |
|---|---|---|
| GET | http://localhost:8080/api/students | 200 OK |
| GET | http://localhost:8080/api/courses | 200 OK |
| GET | http://localhost:8080/api/marks | 200 OK |

## Direct vs Gateway Requests

| Direct Request | Gateway Request |
|---|---|
| localhost:8081/students | localhost:8080/api/students |
| localhost:8082/courses | localhost:8080/api/courses |
| localhost:8083/marks | localhost:8080/api/marks |

Direct requests require the individual service port. Gateway requests use a common port and forward requests to the appropriate service through service discovery.

## Database Configuration

The existing MySQL databases are reused:

- wtn_student_service_db
- wtn_course_service_db
- wtn_marks_service_db

The API Gateway and Eureka Server do not require a database.

## Steps to Run

1. Start MySQL.
2. Create the required databases if they do not exist.
3. Configure the DB_PASSWORD environment variable for each microservice.
4. Start Eureka Server.
5. Start Student, Course and Marks services.
6. Start API Gateway.
7. Open http://localhost:8761 to verify service registration.
8. Test the Gateway endpoints using Postman.

## Screenshots

The screenshots folder contains evidence of Eureka registration and Gateway API testing.

## Observation

Spring Cloud Gateway provides a single entry point for accessing multiple microservices. Eureka helps discover service instances dynamically, and Spring Cloud LoadBalancer resolves service names without hardcoding individual service ports.

## Conclusion

Implemented an API Gateway with discovery-based routing for Student, Course and Marks microservices using Spring Cloud Gateway and Netflix Eureka.
