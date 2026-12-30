
# Exercise 11 - Circuit Breaker using Resilience4J

## Objective

To implement fault tolerance in Student Service using Resilience4J and handle Course Service failures through a fallback response.

## Technologies Used

- Java 21
- Spring Boot 4.0.11
- Spring Cloud
- Resilience4J
- Netflix Eureka
- OpenFeign
- Spring Cloud LoadBalancer
- Spring Cloud Gateway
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
flowchart LR
    A[Client] --> B[API Gateway]
    B --> C[Student Service]
    C --> D[Circuit Breaker]
    D -->|Service Available| E[OpenFeign]
    E --> F[Course Service]
    D -->|Service Unavailable| G[Fallback Response - 503]
```

## Circuit Breaker States

| State | Description |
|---|---|
| CLOSED | Allows normal requests to Course Service |
| OPEN | Blocks requests and returns a fallback response |
| HALF_OPEN | Allows limited trial requests to check service recovery |

## Configuration

| Property | Value |
|---|---|
| Circuit Breaker Name | courseService |
| Sliding Window Type | COUNT_BASED |
| Sliding Window Size | 4 |
| Minimum Number of Calls | 4 |
| Failure Rate Threshold | 50% |
| Wait Duration in OPEN State | 10 seconds |
| Permitted Calls in HALF_OPEN | 2 |
| Automatic State Transition | Enabled |
| Feign Connection Timeout | 2 seconds |
| Feign Read Timeout | 2 seconds |

## Implementation

1. Reused the microservices from Exercise 10.
2. Added the Resilience4J Circuit Breaker dependency to Student Service.
3. Configured the failure threshold and waiting duration.
4. Updated CourseCommunicationController to protect the OpenFeign request.
5. Implemented a fallback method that returns HTTP 503 when the protected request fails.
6. Created an endpoint to monitor circuit breaker states and metrics.
7. Tested service failure and recovery using Postman.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /students/courses/1 | Retrieve course details |
| GET | /students/courses/circuit-state | Monitor circuit breaker state |

Base URL: http://localhost:8081

## Testing Results

| Test Case | Actual Result | Status |
|---|---|---|
| Initial circuit breaker state | CLOSED | Passed |
| Normal service communication | 200 OK | Passed |
| Course Service failure | 503 Service Unavailable | Passed |
| Failure threshold reached | OPEN | Passed |
| Automatic state transition | HALF_OPEN | Passed |
| Two successful trial requests | 200 OK | Passed |
| Service recovery | CLOSED | Passed |

## State Transition

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN: Failure threshold reached
    OPEN --> HALF_OPEN: Wait 10 seconds
    HALF_OPEN --> CLOSED: Successful trial calls
    HALF_OPEN --> OPEN: Failure threshold reached
```

## Database Configuration

The existing MySQL databases are reused:

- wtn_student_service_db
- wtn_course_service_db
- wtn_marks_service_db

Configure the DB_PASSWORD environment variable for each database-connected service.

## Steps to Run

1. Start MySQL.
2. Ensure the required databases exist.
3. Start Eureka Server.
4. Start Course Service, Student Service and Marks Service.
5. Start API Gateway.
6. Verify service registration using http://localhost:8761.
7. Test normal communication using Postman.
8. Stop Course Service and send requests until the circuit becomes OPEN.
9. Wait for the circuit to transition to HALF_OPEN.
10. Restart Course Service and wait for service discovery to refresh.
11. Send two successful trial requests.
12. Verify that the circuit returns to CLOSED.

## Screenshots

The screenshots folder contains evidence of:

1. Initial CLOSED state
2. Successful service communication
3. OPEN state with fallback response
4. HALF_OPEN state
5. Recovery to CLOSED state

## Observation

When Course Service was stopped, Student Service returned a fallback response instead of exposing an internal error. After reaching the failure threshold, the circuit breaker entered the OPEN state.

After the waiting period, it transitioned to HALF_OPEN. Once Course Service was restarted and two successful trial requests were completed, the circuit breaker returned to CLOSED.

## Limitations

The configuration uses small thresholds for demonstration purposes. The fallback implementation handles all exceptions from the protected request. Production applications should distinguish client errors from service failures.

## Conclusion

Successfully implemented and tested fault tolerance using Resilience4J. All three circuit breaker states and automatic service recovery were verified using Postman.
