# AgriConnect — Functional Testing Report

**Project:** AgriConnect — Direct Agricultural Marketplace  
**Stack:** Spring Boot `3.5.16` (Java `21`), Spring Cloud `2025.0.3`, MySQL `8.0.41`, Apache Kafka `4.0.0`, Angular `22.3.4`

---

## 1. Automated Backend Unit Tests (JUnit 5 & Mockito)

| Module | Test Suite | Tests | Failures | Status |
| --- | --- | ---: | ---: | --- |
| `contracts` | `DomainEventTest` | 2 | 0 | PASS |
| `discovery-server` | `DiscoveryServerApplicationTests` | 1 | 0 | PASS |
| `api-gateway` | `GatewayJwtValidatorTest` | 3 | 0 | PASS |
| `auth-service` | `AuthServiceTest` | 7 | 0 | PASS |
| `user-service` | `UserProfileServiceTest` | 4 | 0 | PASS |
| `farmer-service` | `FarmerProfileServiceTest` | 4 | 0 | PASS |
| `product-service` | `ProductServiceTest` | 3 | 0 | PASS |
| `inventory-service` | `InventoryServiceTest` | 5 | 0 | PASS |
| `order-service` | `OrderServiceTest` | 4 | 0 | PASS |
| `payment-service` | `PaymentServiceTest` | 3 | 0 | PASS |
| `notification-service` | `NotificationServiceTest` | 2 | 0 | PASS |
| **Total** | | **38** | **0** | **PASS** |

---

## 2. Functional & Integration Coverage

### Authentication, Security & RBAC
- Customer and Farmer self-registration (`POST /api/auth/register`), with `ADMIN` self-registration blocked (`HTTP 400`).
- Duplicate email rejection (`HTTP 409`), input validation errors (`HTTP 400`), and invalid login rejection (`HTTP 401`).
- Stateless JWT access token validation, refresh token rotation, and revocation on logout/reuse (`HTTP 401`).
- Role-based access control enforced at API Gateway and downstream services (`HTTP 403` for unauthorized role access) plus `X-Internal-Token` enforcement on internal service endpoints.

### User & Farmer Management
- Customer profile retrieval/update (`GET/PUT /api/users/me`) and delivery address CRUD (`/api/users/me/addresses`).
- Farmer profile creation via Kafka `agri.user.registered` event, farm profile updates (`PUT /api/farmers/me`), and Admin farmer verification (`PENDING` -> `VERIFIED` / `REJECTED`).

### Product Catalogue & Inventory
- Category management (`/api/categories`) across 6 core agricultural categories (`Vegetables`, `Grains & Millets`, `Pulses & Legumes`, `Spices & Herbs`, `Seasonal Fruits`, `Oilseeds & Natural Inputs`).
- Farmer product CRUD with owner validation, public search/filtering/sorting/pagination (`GET /api/products`), and real-time stock tracking (`/api/inventory`).
- Atomic stock reservation, commit, and release with optimistic locking and duplicate Kafka event idempotency.

### Cart, Orders, Simulated Payments & Notifications
- Shopping cart item addition, quantity updates, removal, and server-side `BigDecimal` price calculation (`/api/cart`).
- Idempotent order placement (`X-Idempotency-Key`), delivery tracking, customer cancellation with stock restoration, and farmer fulfillment status transitions (`PROCESSING`, `PACKED`, `SHIPPED`, `DELIVERED`).
- Simulated online payment workflow (`UPI_SANDBOX` / success & failure handling without storing real card data) and duplicate-payment prevention.
- Kafka-driven customer notifications (`/api/notifications/mine`, unread count, mark read) and farmer sales dashboard metrics (`/api/orders/farmer/reports/sales`).

### Frontend Build & UI Verification
- Angular production build (`ng build --configuration production`) passed with `0` errors across all lazy-loaded Public, Auth, Customer, Farmer, and Admin routes.
- Verified responsive desktop (`1280x800` / `1440x900`) and mobile (`390x844`) layouts, registration role selection (`Customer` / `Farmer`), and `"Already Signed In"` session prompt with `0` console errors.
