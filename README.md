<p align="center">
  <img src="Capstone_Project/Documentation/images/banner.png" alt="AgriConnect" width="100%">
</p>

<h1 align="center">AgriConnect</h1>

<p align="center">
  Agricultural Marketplace and Management System
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-21-34452C?style=flat-square&logo=openjdk" alt="Java">
  <img src="https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot">
  <img src="https://img.shields.io/badge/Angular-22-DD0031?style=flat-square&logo=angular" alt="Angular">
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL">
  <img src="https://img.shields.io/badge/Apache_Kafka-4.0-231F20?style=flat-square&logo=apachekafka" alt="Kafka">
</p>

<p align="center">
  <b>Wipro TalentNext | Java Full Stack Development | Phase 2</b>
</p>

---

## Repository Overview

This repository contains the 32 hands-on lab exercises and individual capstone project developed during the Wipro TalentNext Phase 2 training program.

AgriConnect is a full-stack agricultural marketplace that connects farmers and customers through a secure, microservices-based platform.

| [Capstone Project](Capstone_Project) | [Lab Exercises](Lab_Practice_Exercises) | [Setup Guide](Capstone_Project/Documentation/Setup_Guide.md) |
| :---: | :---: | :---: |
| Full Stack Application | 32 Hands-on Exercises | Installation and Execution |

## Repository Structure

```text
WTN_Phase2_2300031341/
│
├── Lab_Practice_Exercises/
│   ├── 01_Backend/
│   ├── 02_React/
│   └── 03_Angular/
│
├── Capstone_Project/
│   ├── Backend/
│   ├── Frontend/
│   ├── Documentation/
│   ├── requirements.txt
│   └── README.md
│
└── README.md
```

---

## 01. Capstone Project

### AgriConnect — From Farm to Marketplace

Agricultural businesses often face difficulties in managing product availability, inventory, customer orders and sales through a single platform.

AgriConnect addresses these challenges by providing a centralized marketplace where farmers can list their products and customers can purchase agricultural goods directly.

### Functional Modules

| Module | Functionality |
|---|---|
| Authentication | Registration, login and JWT-based security |
| Farmer Management | Farmer profiles and verification |
| Product Management | Product listing, editing and categories |
| Marketplace | Product browsing, search and filters |
| Inventory | Stock availability and inventory management |
| Shopping Cart | Add, update and remove products |
| Order Management | Checkout and order processing |
| Payment | Simulated online payment |
| Order Tracking | Order status and delivery updates |
| Sales Dashboard | Farmer sales and revenue insights |
| Notifications | Application and order notifications |
| Administration | User management and farmer verification |

### User Roles

| Customer | Farmer | Administrator |
|---|---|---|
| Browse products | Manage products | Manage users |
| Search and filter | Update inventory | Verify farmers |
| Manage shopping cart | Process orders | Manage accounts |
| Complete payments | Track sales | Monitor platform |
| Track orders | Manage farm profile | Control access |

---

## 02. System Architecture

The application follows a distributed microservices architecture. The Angular frontend communicates with backend services through a centralized API Gateway.

```mermaid
flowchart TB
    U["Customer / Farmer / Admin"]
    F["Angular Frontend : 4200"]
    G["API Gateway : 8080"]
    E["Eureka Discovery : 8761"]

    U --> F
    F --> G
    G -. Discovery .-> E

    subgraph MS["Spring Boot Microservices"]
        A["Auth : 8081"]
        B["User : 8082"]
        C["Farmer : 8083"]
        D["Product : 8084"]
        I["Inventory : 8085"]
        O["Order : 8086"]
        P["Payment : 8087"]
        N["Notification : 8088"]
    end

    G --> A
    G --> B
    G --> C
    G --> D
    G --> I
    G --> O
    G --> P
    G --> N

    MS -. Registration .-> E
    MS --> DB[("MySQL - 8 Schemas")]
    MS <-->|Events| K["Apache Kafka : 9092"]

    classDef frontend fill:#34452C,color:#FFFFFF,stroke:#34452C
    classDef service fill:#F4F0E5,color:#34452C,stroke:#829078
    classDef infra fill:#D5A449,color:#252A24,stroke:#B58B43

    class U,F,G frontend
    class A,B,C,D,I,O,P,N service
    class E,DB,K infra
```

### Order Processing Workflow

```mermaid
flowchart LR
    A[Browse Products] --> B[Shopping Cart]
    B --> C[Checkout]
    C --> D[Stock Reservation]
    D --> E[Simulated Payment]
    E --> F[Order Confirmation]
    F --> G[Farmer Processing]
    G --> H[Delivery]
    H --> I[Sales Dashboard]

    classDef process fill:#E8EEDF,color:#34452C,stroke:#829078
    class A,B,C,D,E,F,G,H,I process
```

### Microservices and Responsibilities

| Service | Port | Responsibility |
|---|---:|---|
| Discovery Server | 8761 | Service registration and discovery |
| API Gateway | 8080 | Centralized routing and security |
| Auth Service | 8081 | Authentication and JWT |
| User Service | 8082 | User profiles and addresses |
| Farmer Service | 8083 | Farmer profiles and verification |
| Product Service | 8084 | Products and categories |
| Inventory Service | 8085 | Stock management |
| Order Service | 8086 | Cart and order processing |
| Payment Service | 8087 | Simulated payments |
| Notification Service | 8088 | Application notifications |

---

## Application Demonstration

Explore the AgriConnect application interface, customer marketplace, farmer operations and application navigation.

<p align="center">
  <a href="https://drive.google.com/file/d/1NsPOsz6FQMQnDXKPEHOdAxXDUj0hH5Lx/view?usp=sharing"><b>▶ Watch AgriConnect Demonstration Video</b></a>
</p>

### Application Preview

#### Homepage

<p align="center">
  <img src="Capstone_Project/Documentation/images/01-homepage.webp" alt="AgriConnect Homepage" width="100%">
</p>

#### Customer Marketplace

<p align="center">
  <img src="Capstone_Project/Documentation/images/04-marketplace.webp" alt="Customer Marketplace" width="100%">
</p>

#### Farmer Sales Dashboard

<p align="center">
  <img src="Capstone_Project/Documentation/images/12-sales-dashboard.webp" alt="Farmer Sales Dashboard" width="100%">
</p>

[View All Application Screenshots](Capstone_Project/Documentation/images/)

---

## 03. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Angular, Angular Material, TypeScript, SCSS |
| Backend | Java 21, Spring Boot, REST APIs |
| Database | MySQL, Spring Data JPA, Hibernate |
| Security | Spring Security, JWT, Role-Based Access Control |
| Service Discovery | Netflix Eureka |
| API Gateway | Spring Cloud Gateway |
| Messaging | Apache Kafka |
| Fault Tolerance | Resilience4j |
| API Documentation | Swagger, OpenAPI, Postman |
| Testing | JUnit, Mockito |
| Build Tools | Maven, npm |
| Development Tools | STS, Visual Studio Code |
| Version Control | Git, GitHub |

---

## 04. Installation and Execution

### Prerequisites

- Java JDK 21
- Apache Maven
- Node.js and npm
- MySQL Server 8.0
- Apache Kafka
- Docker Desktop for local Kafka execution

### Project Setup

1. Clone or download this repository.
2. Configure the MySQL database using the provided SQL scripts.
3. Create the backend `.env` file using `.env.example`.
4. Start MySQL and Kafka.
5. Build and start the Spring Boot microservices.
6. Install the frontend dependencies and start Angular.

Refer to the detailed setup instructions for database configuration, environment variables and service startup order.

- [Software Requirements](Capstone_Project/requirements.txt)
- [Installation and Setup Guide](Capstone_Project/Documentation/Setup_Guide.md)
- [Capstone README](Capstone_Project/README.md)

### Application Access

| Application | Local URL |
|---|---|
| Angular Frontend | http://localhost:4200 |
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |

---

## 05. Project Deliverables

| Deliverable | Description | Access |
|---|---|---|
| Backend | Spring Boot microservices | [View Source](Capstone_Project/Backend) |
| Frontend | Angular application | [View Source](Capstone_Project/Frontend) |
| Architecture | System design and communication | [View Document](Capstone_Project/Documentation/Architecture.md) |
| Database Design | Database schemas and relationships | [View Document](Capstone_Project/Documentation/Database_Design.md) |
| Setup Guide | Installation and execution | [View Guide](Capstone_Project/Documentation/Setup_Guide.md) |
| Testing Report | Application testing documentation | [View Report](Capstone_Project/Documentation/Testing_Report.md) |
| API Collection | Postman REST API collection | [View Collection](Capstone_Project/Documentation/AgriConnect.postman_collection.json) |
| Requirements | Required software and tools | [View Requirements](Capstone_Project/requirements.txt) |

---

## 06. Lab Practice Exercises

The hands-on exercises cover backend development, frontend development and full-stack application integration.

| Module | Exercise Range | Total | Source Code |
|---|:---:|:---:|---|
| Backend Development | 01–13 | 13 | [Explore Backend](Lab_Practice_Exercises/01_Backend) |
| React Development | 14–22 | 9 | [Explore React](Lab_Practice_Exercises/02_React) |
| Angular Development | 23–32 | 10 | [Explore Angular](Lab_Practice_Exercises/03_Angular) |
| **Total** | **01–32** | **32** | |

### Backend Development

Spring Boot, REST APIs, JPA, Hibernate, exception handling, microservices, API Gateway, service discovery, security, testing and backend integration.

### React Development

Components, state management, forms, routing, API communication and frontend-backend integration.

### Angular Development

Components, services, directives, routing, forms, HTTP communication and Angular Material.

---

## 07. Developer Information

| | |
|---|---|
| **Name** | Bonishira Akshaya |
| **Roll Number** | 2300031341 |
| **University** | KL University |
| **Program** | B.Tech - Computer Science and Engineering |
| **Training** | Wipro TalentNext Phase 2 |
| **Capstone** | AgriConnect |

---

<p align="center">
  <b>AgriConnect — From Farm to Marketplace</b>
</p>

<p align="center">
  Wipro TalentNext · Java Full Stack Development
</p>
