# Exercise 12 – Apache Kafka Integration

## Objective

To implement asynchronous communication between Student Service and Marks Service using Apache Kafka.

## Technologies Used

- Java 21
- Spring Boot
- Spring Cloud
- Apache Kafka
- Docker
- MySQL
- Postman
- Spring Tools Suite

## Architecture

```mermaid
flowchart LR
    A[Postman] --> B[Student Service]
    B --> C[(MySQL)]
    B --> D[Kafka Producer]
    D --> E[student-events Topic]
    E --> F[Kafka Consumer]
    F --> G[Marks Service]
```

## Implementation

1. Configured Apache Kafka using Docker.
2. Created a Kafka topic named `student-events`.
3. Added Spring Kafka dependencies to Student Service and Marks Service.
4. Implemented a producer to publish events after student registration.
5. Implemented a consumer in Marks Service to receive student registration events.
6. Tested student registration using Postman.
7. Verified published messages and consumer group offsets using Kafka CLI commands.

## Kafka Configuration

| Parameter | Value |
|---|---|
| Bootstrap Server | localhost:9092 |
| Topic | student-events |
| Partitions | 1 |
| Replication Factor | 1 |
| Consumer Group | marks-service-group |

## Kafka Setup

```bash
docker pull apache/kafka:4.0.0
docker run -d --name wtn-kafka -p 127.0.0.1:9092:9092 apache/kafka:4.0.0
```

Create the topic:

```bash
docker exec wtn-kafka /opt/kafka/bin/kafka-topics.sh --create --topic student-events --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1
```

For an existing container:

```bash
docker start wtn-kafka
```

## API Testing

**Method:** POST

**Endpoint:** `http://localhost:8081/students?departmentId=1`

Request body:

```json
{
    "studentName": "Kafka Test Student",
    "email": "kafka.test@example.com"
}
```

Response status: `201 Created`

## Testing Results

| Test | Result |
|---|---|
| Kafka broker setup | Successful |
| Topic creation | Successful |
| Student registration | 201 Created |
| Event publishing | Successful |
| Published messages | 2 |
| Consumer group current offset | 2 |
| Log-end offset | 2 |
| Consumer lag | 0 |

## Screenshots

- [Kafka Topic Creation](screenshots/01_Kafka_Topic_Created.png)
- [Student Registration](screenshots/02_Kafka_Student_Registration_201.png)
- [Published Events](screenshots/03_Kafka_Published_Events.png)
- [Consumer Group Verification](screenshots/04_Kafka_Consumer_Group_Verification.png)

## Observation

Student registration events were successfully published to Kafka. The Marks Service consumer group committed offsets for both messages with zero lag.

The consumer group offsets were verified using Kafka CLI. Application-level console output was not captured separately.

## Limitations

This implementation uses a single Kafka broker and asynchronous event publishing for learning purposes. Database persistence and Kafka publishing are not atomic.

## Conclusion

Successfully implemented and tested event-driven communication between Student Service and Marks Service using Apache Kafka.