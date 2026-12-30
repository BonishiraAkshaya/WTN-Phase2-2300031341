# GenAI-Assisted Backend Evaluation

## 1. Objective

To use Generative AI to assist in backend testing,
exception analysis, SQL verification and code review.

## 2. REST API Testing

Generative AI assisted in preparing API test scenarios.
The following Gateway requests were verified using Postman.

| Method | Endpoint | Actual Result |
|---|---|---|
| GET | /api/students | 200 OK |
| GET | /api/courses | 200 OK |
| GET | /api/marks | 200 OK |

## 3. Exception Analysis

The backend was reviewed for possible exceptions, including:

- Invalid input data
- Missing student or course records
- Database connection failures
- Inter-service communication failures

Improved exception handling and meaningful HTTP status
codes were identified as future improvements.

## 4. SQL Verification

SQL queries were used to verify database records and
validate marks data.

| Table | Records Verified |
|---|---:|
| students | 3 |
| courses | 1 |
| marks | 1 |

Database validation returned zero invalid marks records.

The verification queries are available in
[database_verification.sql](../database/database_verification.sql).

## 5. Service Class Review

The service-layer implementation was reviewed for:

- Input validation
- Business logic
- Database operations
- Inter-service communication
- Exception handling

## 6. Improvement Recommendations

- Introduce authentication and authorization.
- Improve centralized exception handling.
- Validate cross-service references.
- Improve Kafka event publishing reliability.
- Expand integration test coverage.

## 7. Conclusion

Generative AI assisted in backend evaluation, test case
preparation, SQL verification and identifying improvements.

All 16 service-level unit tests passed, and the three
verified Gateway API requests returned HTTP 200.
