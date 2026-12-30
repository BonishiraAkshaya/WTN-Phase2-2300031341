# AgriConnect — System Architecture

## 1. Architectural Overview
AgriConnect uses a Spring Boot microservices backend behind a Spring Cloud API Gateway, registered with Netflix Eureka, backed by service-owned MySQL 8.0 schemas, Apache Kafka (KRaft) for asynchronous business events, and an Angular 22 standalone frontend.

```text
Angular 22 Frontend (:4200)
        │
        ▼
API Gateway (:8080) ── JWT Validation + RBAC + CORS
        │
        ├── Discovery Server / Eureka (:8761)
        ├── AuthService (:8081) ─────────► agri_auth
        ├── UserService (:8082) ─────────► agri_users
        ├── FarmerService (:8083) ───────► agri_farmers
        ├── ProductService (:8084) ──────► agri_products
        ├── InventoryService (:8085) ────► agri_inventory
        ├── OrderService (:8086) ────────► agri_orders        (Resilience4J Circuit Breakers)
        ├── PaymentService (:8087) ──────► agri_payments
        └── NotificationService (:8088) ─► agri_notifications
                                              ▲
                         Apache Kafka (:9092) ┘
```

---

## 2. Service Responsibilities & Ports

| Service | Port | Responsibility |
| --- | ---: | --- |
| `discovery-server` | `8761` | Eureka service registry and health monitoring |
| `api-gateway` | `8080` | Central routing, JWT validation, RBAC path enforcement, CORS |
| `auth-service` | `8081` | Registration, login, BCrypt hashing, JWT access/refresh tokens, admin bootstrap |
| `user-service` | `8082` | Customer profile and delivery address management |
| `farmer-service` | `8083` | Farmer profile, farm details, and admin verification workflow |
| `product-service` | `8084` | Product catalogue, categories, search/filtering, and image upload |
| `inventory-service` | `8085` | Stock tracking, low-stock alerts, reservation, commit, and release |
| `order-service` | `8086` | Shopping cart, idempotent order placement, status transitions, farmer sales reports |
| `payment-service` | `8087` | Simulated online payment workflow (success/failure, no real card storage) |
| `notification-service` | `8088` | Idempotent in-app notifications consumed from Kafka domain events |

---

## 3. Inter-Service Communication & Resilience
- **Synchronous REST (`RestClient` + `@LoadBalanced`)**: `order-service` queries `product-service`, `inventory-service`, and `farmer-service` via Eureka service names, protected by **Resilience4J** circuit breakers (`productService`, `inventoryService`) and bounded connect/read timeouts.
- **Asynchronous Events (Apache Kafka)**:
  - `auth-service` -> user registration events
  - `farmer-service` -> farmer verification events
  - `product-service` -> product created/updated/deleted events
  - `inventory-service` -> low-stock alert events
  - `order-service` -> order created/status-changed/cancelled events
  - `payment-service` -> payment completed/failed events
  - `notification-service` -> consumes business events idempotently via event keys

---

## 4. Security & Roles
- **Roles**: `CUSTOMER`, `FARMER`, `ADMIN` (self-registration restricted to `CUSTOMER` and `FARMER`).
- **Authentication**: Stateless JWT (`HS256`) validated at `api-gateway` and downstream resource servers, with refresh token rotation and `BCrypt` password hashing.
- **Internal Service Protection**: Internal service endpoints require the `X-Internal-Token` header configured via `INTERNAL_SERVICE_TOKEN`.
