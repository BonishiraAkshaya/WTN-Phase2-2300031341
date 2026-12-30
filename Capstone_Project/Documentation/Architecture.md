# AgriConnect — System Architecture

AgriConnect is designed using a microservices architecture in which individual services manage specific business operations. The application uses Angular for the frontend, Spring Boot for backend services, MySQL for data persistence and Apache Kafka for event-driven communication.

## 1. High-Level Architecture

```mermaid
flowchart TB
    U["Customer | Farmer | Administrator"]
    F["Angular 22 Frontend : 4200"]
    G["API Gateway : 8080<br/>JWT | RBAC | CORS | Routing"]
    E["Eureka Discovery Server : 8761"]

    U --> F
    F -->|REST API| G
    G -. Service Discovery .-> E

    subgraph MS["Spring Boot Microservices"]
        direction TB
        A["Auth Service : 8081"]
        B["User Service : 8082"]
        C["Farmer Service : 8083"]
        D["Product Service : 8084"]
        I["Inventory Service : 8085"]
        O["Order Service : 8086"]
        P["Payment Service : 8087"]
        N["Notification Service : 8088"]
    end

    G --> A & B & C & D & I & O & P & N
    MS -. Service Registration .-> E
    MS --> DB[("MySQL 8.0 : 3306<br/>8 Service-owned Schemas")]
    MS <-->|Business Events| K["Apache Kafka : 9092"]

    classDef main fill:#34452C,color:#FFFFFF,stroke:#34452C
    classDef service fill:#F4F0E5,color:#34452C,stroke:#829078
    classDef infra fill:#D5A449,color:#252A24,stroke:#B58B43

    class U,F,G main
    class A,B,C,D,I,O,P,N service
    class E,DB,K infra
```

## 2. Architectural Layers

| Layer | Responsibility |
|---|---|
| Presentation Layer | Angular components, forms, dashboards and user interactions |
| Gateway Layer | Request routing, JWT validation and access control |
| Service Layer | Business logic and independent microservices |
| Persistence Layer | JPA, Hibernate and MySQL |
| Messaging Layer | Asynchronous communication using Kafka |
| Discovery Layer | Service registration and discovery using Eureka |

## 3. Microservices and Responsibilities

| Service | Port | Responsibility |
|---|---:|---|
| Discovery Server | 8761 | Service registration and discovery |
| API Gateway | 8080 | Routing, JWT validation, RBAC and CORS |
| Auth Service | 8081 | Registration, login, password hashing and token management |
| User Service | 8082 | Customer profiles and delivery addresses |
| Farmer Service | 8083 | Farm profiles and farmer verification |
| Product Service | 8084 | Product catalogue, categories, search and image upload |
| Inventory Service | 8085 | Stock management, reservation and low-stock alerts |
| Order Service | 8086 | Shopping cart, order processing and sales reports |
| Payment Service | 8087 | Simulated payment processing |
| Notification Service | 8088 | Event-driven application notifications |

## 4. Database Architecture

Each business microservice manages its own database schema. This separates data ownership and reduces direct dependencies between services.

```mermaid
flowchart LR
    A[Auth Service] --> A1[(agri_auth)]
    B[User Service] --> B1[(agri_users)]
    C[Farmer Service] --> C1[(agri_farmers)]
    D[Product Service] --> D1[(agri_products)]
    E[Inventory Service] --> E1[(agri_inventory)]
    F[Order Service] --> F1[(agri_orders)]
    G[Payment Service] --> G1[(agri_payments)]
    H[Notification Service] --> H1[(agri_notifications)]

    classDef service fill:#34452C,color:#FFFFFF,stroke:#34452C
    classDef database fill:#F4F0E5,color:#34452C,stroke:#829078

    class A,B,C,D,E,F,G,H service
    class A1,B1,C1,D1,E1,F1,G1,H1 database
```

The database layer uses MySQL, Spring Data JPA and Hibernate for persistence and transaction management.

For additional details, refer to [Database Design](Database_Design.md).

## 5. Authentication and Authorization

```mermaid
sequenceDiagram
    actor User
    participant UI as Angular
    participant GW as API Gateway
    participant AS as Auth Service
    participant DB as MySQL

    User->>UI: Enter login credentials
    UI->>GW: Login request
    GW->>AS: Forward request
    AS->>DB: Retrieve account
    DB-->>AS: Account details
    AS->>AS: Validate BCrypt password

    alt Valid credentials
        AS-->>GW: JWT access and refresh tokens
        GW-->>UI: Authentication response
        UI-->>User: Role-based dashboard
    else Invalid credentials
        AS-->>GW: Authentication failure
        GW-->>UI: Error response
    end
```

### Security Implementation

- Spring Security with JWT authentication.
- BCrypt password hashing.
- Access and refresh token management.
- Role-based authorization for CUSTOMER, FARMER and ADMIN.
- Self-registration restricted to customers and farmers.
- Internal service endpoints protected using X-Internal-Token.
- Sensitive configuration maintained through environment variables.

## 6. Inter-Service Communication

AgriConnect uses both synchronous REST communication and asynchronous Kafka events.

### Synchronous Communication

The Order Service communicates with Product, Inventory and Farmer services using REST requests.

Service discovery and load-balanced communication are managed through Eureka and Spring Cloud.

```mermaid
flowchart LR
    O["Order Service"]
    P["Product Service"]
    I["Inventory Service"]
    F["Farmer Service"]

    O -->|Product validation| P
    O -->|Stock operations| I
    O -->|Farmer information| F

    classDef primary fill:#34452C,color:#FFFFFF
    classDef secondary fill:#F4F0E5,color:#34452C,stroke:#829078

    class O primary
    class P,I,F secondary
```

### Asynchronous Communication

Apache Kafka is used to publish and consume business events without requiring direct synchronous communication for every operation.

```mermaid
flowchart LR
    A[Auth Service]
    F[Farmer Service]
    P[Product Service]
    I[Inventory Service]
    O[Order Service]
    PA[Payment Service]

    K["Apache Kafka"]
    N["Notification Service"]

    A -->|Registration events| K
    F -->|Verification events| K
    P -->|Product events| K
    I -->|Low-stock events| K
    O -->|Order events| K
    PA -->|Payment events| K

    K -->|Business events| N

    classDef producer fill:#F4F0E5,color:#34452C,stroke:#829078
    classDef broker fill:#D5A449,color:#252A24
    classDef consumer fill:#34452C,color:#FFFFFF

    class A,F,P,I,O,PA producer
    class K broker
    class N consumer
```

The Notification Service processes business events using event keys to prevent duplicate notifications.

## 7. Order Processing Workflow

```mermaid
flowchart TD
    A[Customer browses products]
    B[Add products to cart]
    C[Checkout]
    D[Validate and reserve inventory]
    E[Simulated payment]
    F{Payment successful?}
    G[Confirm order]
    H[Farmer processes order]
    I[Packed]
    J[Shipped]
    K[Delivered]
    L[Release reserved stock]
    M[Payment failed]
    N[Update sales information]

    A --> B --> C --> D --> E --> F
    F -->|Yes| G --> H --> I --> J --> K --> N
    F -->|No| L --> M

    classDef process fill:#F4F0E5,color:#34452C,stroke:#829078
    classDef success fill:#34452C,color:#FFFFFF
    classDef failure fill:#FBE5DE,color:#943D27
    classDef decision fill:#D5A449,color:#252A24

    class A,B,C,D,E,H,I,J process
    class G,K,N success
    class L,M failure
    class F decision
```

The payment module is designed for demonstration purposes. It simulates payment success and failure without processing real financial transactions or storing real card details.

## 8. Fault Tolerance and Reliability

Resilience4j is used in the Order Service to protect calls to Product and Inventory services.

The application includes:

- Circuit breakers for selected inter-service calls.
- Connection and response timeouts.
- Centralized exception handling.
- Request validation.
- Inventory reservation and release.
- Idempotent order and payment operations.
- Duplicate notification prevention.
- Structured application logging.

## 9. Development and Deployment Environment

| Component | Technology |
|---|---|
| Frontend Runtime | Node.js and Angular |
| Backend Runtime | Java 21 and Spring Boot |
| Database | MySQL 8.0 |
| Message Broker | Apache Kafka |
| Service Registry | Netflix Eureka |
| Local Kafka Environment | Docker |
| Build Tools | Maven and npm |
| API Testing | Postman |
| Unit Testing | JUnit and Mockito |

The frontend and backend services run locally, while Kafka can be started using Docker.

## 10. Related Documentation

| Document | Access |
|---|---|
| Database Design | [View Document](Database_Design.md) |
| Installation and Setup | [View Guide](Setup_Guide.md) |
| Testing Report | [View Report](Testing_Report.md) |
| Postman API Collection | [View Collection](AgriConnect.postman_collection.json) |
| Capstone Overview | [View README](../README.md) |

---

**AgriConnect — Agricultural Marketplace and Management System**

Wipro TalentNext Phase 2
