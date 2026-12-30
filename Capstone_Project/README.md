# AgriConnect — Agriculture Marketplace Platform

**Wipro TalentNext Phase 2 Individual Capstone**  
**Student:** Bonishira Akshaya (`2300031341`)

AgriConnect is a full-stack agricultural marketplace connecting Indian farmers directly with customers, retailers, and wholesalers. Farmers manage farm profiles, product listings, inventory, and orders, while customers browse produce, manage carts, complete simulated online payments, and track deliveries.

---

## Technology Stack

| Layer | Technology | Version |
| --- | --- | --- |
| **Java / Build** | JDK LTS / Apache Maven | `21.0.8` / `3.9.11` |
| **Backend Microservices** | Spring Boot / Spring Cloud | `3.5.16` / `2025.0.3` |
| **Service Discovery & Gateway** | Netflix Eureka / Spring Cloud Gateway | `4.3.x` |
| **Resilience & API Docs** | Resilience4J / springdoc-openapi | `2.8.17` |
| **JWT Security** | JJWT + Spring Security | `0.12.6` |
| **Frontend** | Angular / Angular Material / Chart.js | `22.3.4` / `22.3.5` |
| **Database** | MySQL Community Server (8 service schemas) | `8.0.41` |
| **Messaging** | Apache Kafka (KRaft, Docker) | `4.0.0` |

---

## Project Structure

```text
Capstone-Project/
├── Backend/
│   ├── contracts/                  # Shared DTOs, security constants, Kafka events, ApiErrorResponse
│   ├── infra/mysql/
│   │   └── init-databases.sql      # Creates 8 service-owned schemas + least-privilege user
│   ├── scripts/
│   │   ├── start-all.ps1           # Starts all 10 Java microservices and Angular dev server
│   │   └── stop-all.ps1            # Stops running processes from Backend/logs/all.pids
│   ├── services/                   # 10 Spring Boot services (Discovery, Gateway, Auth, User, Farmer, Product, Inventory, Order, Payment, Notification)
│   ├── docker-compose.yml          # Single-node Kafka KRaft container
│   ├── pom.xml                     # Root Maven aggregator & dependency management
│   └── .env.example                # Environment variable template (never commit .env)
├── Frontend/                       # Angular + Angular Material + custom SCSS storefront & consoles
├── docs/
│   ├── Architecture.md
│   ├── Database_Design.md
│   ├── Setup_Guide.md
│   ├── Testing_Report.md
│   └── AgriConnect.postman_collection.json
└── .gitignore
```

---

## Quick Start

1. **Environment File**: Copy `Backend/.env.example` to `Backend/.env` and configure local MySQL, JWT, internal token, and admin seed values.
2. **MySQL Schemas**: Run `Backend/infra/mysql/init-databases.sql` (after replacing the placeholder password locally) against local MySQL `8.0.41`.
3. **Apache Kafka**: Start Kafka from `Backend/` via `docker compose up -d`.
4. **Launch Stack**: Run `Backend/scripts/start-all.ps1` and open `http://localhost:4200`.

For detailed setup, architecture, schema design, and testing records, see `docs/`.
