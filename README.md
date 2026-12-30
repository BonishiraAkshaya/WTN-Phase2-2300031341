<img src="Capstone\_Project/Documentation/images/banner.png" alt="AgriConnect Banner" width="100%">

\# AgriConnect



\### Agricultural Marketplace and Management System



Connecting Farmers. Empowering Customers.



\*\*Wipro TalentNext | Java Full Stack Development | Phase 2\*\*



!\[Java](https://img.shields.io/badge/Java-21-52763D)

!\[Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-52763D)

!\[Angular](https://img.shields.io/badge/Angular-22-B85C38)

!\[MySQL](https://img.shields.io/badge/MySQL-8.0-34452C)

!\[Kafka](https://img.shields.io/badge/Apache%20Kafka-4.0-34452C)



</div>



\---



\## About the Repository



This repository contains the hands-on lab exercises and individual capstone project developed during the Wipro TalentNext Phase 2 Java Full Stack Development training program.



The capstone project, AgriConnect, is an agricultural marketplace that connects farmers directly with customers through a secure, microservices-based web application.



\## Repository Structure



| Module | Description |

|---|---|

| \[Backend Exercises](Lab\_Practice\_Exercises/01\_Backend) | Exercises 01–13 |

| \[React Exercises](Lab\_Practice\_Exercises/02\_React) | Exercises 14–22 |

| \[Angular Exercises](Lab\_Practice\_Exercises/03\_Angular) | Exercises 23–32 |

| \[Capstone Project](Capstone\_Project) | AgriConnect full-stack application |



\## AgriConnect — Project Overview



AgriConnect provides a digital platform where farmers can manage agricultural products, monitor inventory, process customer orders and track sales.



Customers can explore agricultural products, compare prices, manage their cart, complete simulated payments and track their orders.



Administrators manage users and farmer verification.



\## Functional Modules



| Customer | Farmer | Administrator |

|---|---|---|

| Registration and login | Farmer profile | User management |

| Product browsing | Product management | Farmer verification |

| Search and filters | Inventory management | Platform administration |

| Shopping cart | Order management | Account management |

| Checkout and payment | Sales dashboard | Role-based access |

| Order tracking | Product availability | |



\## System Architecture



AgriConnect follows a microservices architecture with an Angular frontend, Spring Cloud API Gateway, Eureka service discovery, MySQL databases and Apache Kafka for asynchronous communication.



```mermaid

flowchart TD

&#x20;   U\[Customer / Farmer / Admin]

&#x20;   F\[Angular Frontend - 4200]

&#x20;   G\[API Gateway - 8080]

&#x20;   E\[Eureka Discovery - 8761]



&#x20;   U --> F

&#x20;   F --> G

&#x20;   G -. Service Discovery .-> E



&#x20;   subgraph Services\[Business Microservices]

&#x20;       A\[Auth Service]

&#x20;       US\[User Service]

&#x20;       FA\[Farmer Service]

&#x20;       P\[Product Service]

&#x20;       I\[Inventory Service]

&#x20;       O\[Order Service]

&#x20;       PA\[Payment Service]

&#x20;       N\[Notification Service]

&#x20;   end



&#x20;   G --> A

&#x20;   G --> US

&#x20;   G --> FA

&#x20;   G --> P

&#x20;   G --> I

&#x20;   G --> O

&#x20;   G --> PA

&#x20;   G --> N



&#x20;   Services --> DB\[(MySQL - 8 Schemas)]

&#x20;   Services -. Event Communication .-> K\[Apache Kafka]

```



\## Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | Angular, Angular Material, TypeScript, SCSS |

| Backend | Java 21, Spring Boot, Spring Data JPA |

| Security | Spring Security, JWT, Role-Based Access Control |

| Database | MySQL, Hibernate |

| Microservices | Spring Cloud Gateway, Eureka |

| Messaging | Apache Kafka |

| Fault Tolerance | Resilience4j |

| API Documentation | Swagger, OpenAPI, Postman |

| Testing | JUnit, Mockito |

| Build Tools | Maven, npm |

| Version Control | Git, GitHub |



\## Microservices



| Service | Port | Responsibility |

|---|---:|---|

| Discovery Server | 8761 | Service registration and discovery |

| API Gateway | 8080 | Request routing and security |

| Auth Service | 8081 | Authentication and JWT |

| User Service | 8082 | User profiles and addresses |

| Farmer Service | 8083 | Farmer profiles and verification |

| Product Service | 8084 | Products and categories |

| Inventory Service | 8085 | Stock management |

| Order Service | 8086 | Cart and order processing |

| Payment Service | 8087 | Simulated payment processing |

| Notification Service | 8088 | Application notifications |



\## Getting Started



The application requires Java 21, Maven, Node.js, npm, MySQL and Kafka.



Detailed installation, database configuration and application startup instructions are available below.



\- \[Software Requirements](Capstone\_Project/requirements.txt)

\- \[Installation and Setup Guide](Capstone\_Project/Documentation/Setup\_Guide.md)

\- \[Capstone README](Capstone\_Project/README.md)



\### Application URLs



| Application | URL |

|---|---|

| Angular Frontend | http://localhost:4200 |

| API Gateway | http://localhost:8080 |

| Eureka Dashboard | http://localhost:8761 |



\## Project Documentation



| Document | Description |

|---|---|

| \[Architecture](Capstone\_Project/Documentation/Architecture.md) | System design and service communication |

| \[Database Design](Capstone\_Project/Documentation/Database\_Design.md) | Database schemas and relationships |

| \[Setup Guide](Capstone\_Project/Documentation/Setup\_Guide.md) | Installation and execution |

| \[Testing Report](Capstone\_Project/Documentation/Testing\_Report.md) | Project testing documentation |

| \[Postman Collection](Capstone\_Project/Documentation/AgriConnect.postman\_collection.json) | REST API testing |



\## Lab Practice Exercises



The repository includes 32 hands-on exercises covering backend development, React and Angular.



| Category | Exercise Range | Total |

|---|---|---:|

| Backend Development | 01–13 | 13 |

| React Development | 14–22 | 9 |

| Angular Development | 23–32 | 10 |

| \*\*Total\*\* | \*\*01–32\*\* | \*\*32\*\* |



\## Developer Details



| | |

|---|---|

| Name | Bonishira Akshaya |

| Roll Number | 2300031341 |

| University | KL University |

| Degree | B.Tech - Computer Science and Engineering |

| Training | Wipro TalentNext Phase 2 |

| Project | AgriConnect |



\## Project Demonstration



The demonstration covers customer registration, product browsing,

farmer product management, inventory, checkout, simulated payments,

order tracking and sales dashboard.



The demonstration video will be added here once recording is complete.



\---



<div align="center">



\*\*AgriConnect — From Farm to Marketplace\*\*



Wipro TalentNext Full Stack Development



</div>



