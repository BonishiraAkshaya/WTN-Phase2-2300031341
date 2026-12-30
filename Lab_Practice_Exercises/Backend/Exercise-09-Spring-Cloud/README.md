
# Exercise 09 - Netflix OSS and Spring Cloud

## Objective

To implement service discovery and communication between independent microservices using Eureka Server, OpenFeign and Spring Cloud LoadBalancer.

## Technologies Used

- Java 21
- Spring Boot 4.0.11
- Spring Cloud 2025.1.6
- Netflix Eureka
- OpenFeign
- Spring Cloud LoadBalancer
- Spring Data JPA
- MySQL
- Maven
- Postman

## Microservices

| Application | Port | Database |
|---|---|---|
| Eureka Server | 8761 | Not required |
| Student Service | 8081 | wtn_student_service_db |
| Course Service | 8082 | wtn_course_service_db |
| Marks Service | 8083 | wtn_marks_service_db |

## Architecture

```mermaid
flowchart TD
    E[Eureka Discovery Server - 8761]
    S[Student Service - 8081]
    C[Course Service - 8082]
    M[Marks Service - 8083]

    S -. Registration .-> E
    C -. Registration .-> E
    M -. Registration .-> E

    S -->|OpenFeign / LoadBalancer| C

    S --> SD[(Student Database)]
    C --> CD[(Course Database)]
    M --> MD[(Marks Database)]
```

## Implementation

1. Created a Eureka Discovery Server.
2. Configured all three microservices as Eureka clients.
3. Registered the microservices with Eureka.
4. Implemented OpenFeign for communication between Student Service and Course Service.
5. Implemented Spring Cloud LoadBalancer using RestClient.
6. Configured separate normal and load-balanced RestClient builders.
7. Tested service communication using Postman.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | http://localhost:8761 | Eureka Dashboard |
| GET | http://localhost:8082/courses/1 | Direct Course Service request |
| GET | http://localhost:8081/students/courses/1 | OpenFeign communication |
| GET | http://localhost:8081/students/loadbalanced/courses/1 | LoadBalancer communication |

## Sample Response

```json
{
    "courseId": 1,
    "courseName": "Java Programming",
    "credits": 4
}
```

## Steps to Run

1. Start MySQL.
2. Create the required databases if they do not exist.
3. Configure the DB_PASSWORD environment variable for each microservice.
4. Start Eureka Server.
5. Start Student Service, Course Service and Marks Service.
6. Open the Eureka Dashboard at http://localhost:8761.
7. Create a course record if the course database is empty.
8. Test the communication endpoints using Postman with an existing course ID.

## Testing Results

- All three microservices were registered with Eureka.
- OpenFeign communication returned HTTP 200 OK.
- LoadBalancer communication returned HTTP 200 OK.
- Service communication was implemented without hardcoding the Course Service port in Student Service.

## Screenshots

The screenshots folder contains evidence of Eureka registration and successful API testing.

## Observation

Eureka allows microservices to discover each other dynamically. OpenFeign simplifies REST API communication, while Spring Cloud LoadBalancer resolves service names and selects available service instances.

This exercise uses one instance of each microservice and demonstrates discovery-based communication.

## Conclusion

Successfully implemented service discovery and inter-service communication using Netflix Eureka, OpenFeign and Spring Cloud LoadBalancer.
