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
- **Monetary Precision**: Prices, subtotals, fees, and totals use `DECIMAL(12,2)` / Java `BigDecimal`.
- **Preventing Overselling**: `inventory_items` uses optimistic locking (`version`) with atomic `available_qty` / `reserved_qty` reservation and release records.
- **Idempotency**:
  - `orders` enforces idempotency keys on order placement (`X-Idempotency-Key`) to prevent duplicate orders.
  - `payments` prevents duplicate payment initiation on already-paid orders.
  - `inventory-service`, `payment-service`, and `notification-service` track processed Kafka event IDs (`processed_events`) to ignore duplicate deliveries.
- **Product Catalogue State**: `agri_products.categories` holds 6 active categories (`Vegetables`, `Grains & Millets`, `Pulses & Legumes`, `Spices & Herbs`, `Seasonal Fruits`, `Oilseeds & Natural Inputs`), and `agri_products.products` holds 36 active marketplace listings paired with `agri_inventory.inventory_items`.
