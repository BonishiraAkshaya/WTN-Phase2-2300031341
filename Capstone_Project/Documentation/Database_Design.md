# AgriConnect — Database Design

## 1. Schema-per-Service Isolation (MySQL 8.0.41)
Each business microservice owns a dedicated MySQL schema managed via `Backend/infra/mysql/init-databases.sql` and a least-privilege application user (`agriconnect_app`).

| Microservice | MySQL Schema | Core Tables |
| --- | --- | --- |
| `auth-service` | `agri_auth` | `users`, `refresh_tokens` |
| `user-service` | `agri_users` | `customer_profiles`, `addresses` |
| `farmer-service` | `agri_farmers` | `farmer_profiles` |
| `product-service` | `agri_products` | `categories`, `products` |
| `inventory-service` | `agri_inventory` | `inventory_items`, `stock_reservations`, `stock_movements`, `processed_events` |
| `order-service` | `agri_orders` | `carts`, `cart_items`, `orders`, `order_items`, `order_status_history` |
| `payment-service` | `agri_payments` | `payments`, `processed_events` |
| `notification-service` | `agri_notifications` | `notifications`, `processed_events` |

---

## 2. Key Integrity & Concurrency Controls

- **Monetary Precision:** Prices, subtotals, fees and totals use DECIMAL(12,2) and Java BigDecimal.

- **Inventory Management:** Transactional stock reservation, commit and release operations help prevent overselling and maintain accurate stock availability.

- **Idempotency:**
  - Order placement uses idempotency keys to prevent duplicate orders.
  - Payment validation helps prevent duplicate payments.
  - Inventory, payment and notification services track processed Kafka events to handle duplicate deliveries.

- **Product Catalogue:** The demo data includes 6 agricultural categories and 36 initial product listings with corresponding inventory records.

- **Data Isolation:** Each business microservice manages its own database schema, reducing dependencies between services.
