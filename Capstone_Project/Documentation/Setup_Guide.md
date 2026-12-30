# AgriConnect — Local Setup Guide

## 1. Prerequisites
- **Java**: JDK 21 (`21.0.8`)
- **Build Tool**: Apache Maven (`3.9.11`)
- **Node.js & npm**: Node `26.x` / npm (compatible with Angular `22.3.x`)
- **Database**: Local MySQL Community Server `8.0.41` on `localhost:3306`
- **Messaging**: Docker Desktop / Docker Engine for single-node Apache Kafka `4.0.0` (KRaft)

---

## 2. Environment Configuration
1. Copy `Backend/.env.example` to `Backend/.env` (never commit `Backend/.env`).
2. Populate strong local values for:
   - `MYSQL_APP_USER` / `MYSQL_APP_PASSWORD`
   - `JWT_SECRET` (at least 32 characters)
   - `INTERNAL_SERVICE_TOKEN`
   - `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`

---

## 3. Initialize MySQL & Kafka
1. Apply `Backend/infra/mysql/init-databases.sql` using MySQL root after replacing the password placeholder locally to create all 8 schemas (`agri_auth` through `agri_notifications`) and grant privileges to `agriconnect_app`.
2. Start Kafka from `Backend/`:
   ```powershell
   cd D:\WTN-Phase2-2300031341\Capstone-Project\Backend
   docker compose up -d
   docker compose ps
   ```

---

## 4. Build & Run
1. Build all Maven modules (if JARs are not yet built):
   ```powershell
   cd D:\WTN-Phase2-2300031341\Capstone-Project\Backend
   mvn package
   ```
2. Install frontend packages (if needed) and build or serve:
   ```powershell
   cd D:\WTN-Phase2-2300031341\Capstone-Project\Frontend
   npm install
   ```
3. Launch all 10 Java microservices and the Angular dev server:
   ```powershell
   powershell -ExecutionPolicy Bypass -File D:\WTN-Phase2-2300031341\Capstone-Project\Backend\scripts\start-all.ps1
   ```
4. Access the application:
   - **Frontend**: `http://localhost:4200`
   - **API Gateway**: `http://localhost:8080`
   - **Eureka Registry**: `http://localhost:8761`
5. *(Optional on a fresh database)* After services start once and create the tables, seed the 36 demo products, 6 categories, sample farm profiles, and stock records:
   ```powershell
   mysql -u agriconnect_app -p < D:\WTN-Phase2-2300031341\Capstone-Project\Backend\infra\mysql\seed-demo-data.sql
   ```
6. Stop all launched processes:
   ```powershell
   powershell -ExecutionPolicy Bypass -File D:\WTN-Phase2-2300031341\Capstone-Project\Backend\scripts\stop-all.ps1
   ```
