# AgriConnect — Local Setup Guide

This guide explains how to configure and run AgriConnect
on a local Windows system using PowerShell.

## 1. Prerequisites

- Java JDK 21
- Apache Maven 3.9.11
- Node.js 26.x and npm
- MySQL Community Server 8.0
- Docker Desktop for Apache Kafka 4.0.0
- Git

---

## 2. Clone the Repository

```powershell
git clone https://github.com/BonishiraAkshaya/WTN-Phase2-2300031341.git
cd WTN-Phase2-2300031341
cd Capstone_Project
```

All the following steps use relative paths and do not
depend on a specific drive or installation directory.

---

## 3. Environment Configuration

From the Capstone_Project directory, create the backend
environment configuration file:

```powershell
Copy-Item Backend/.env.example Backend/.env
```

Open `Backend/.env` and configure the following values:

- `MYSQL_APP_USER`
- `MYSQL_APP_PASSWORD`
- `JWT_SECRET` (at least 32 bytes)
- `INTERNAL_SERVICE_TOKEN`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`

Use strong local credentials and ensure that the MySQL
credentials match the database configuration.

Do not commit the `.env` file to GitHub.

---

## 4. Initialize MySQL and Kafka

### MySQL Configuration

Start the local MySQL Server on port `3306`.

Open the following SQL script in MySQL Workbench:

`Backend/infra/mysql/init-databases.sql`

Replace the password placeholder with your configured
database password and execute the script as a MySQL
administrator.

The script creates eight database schemas and grants
the required permissions to the application user.

### Kafka Configuration

Start Docker Desktop and execute:

```powershell
cd Backend
docker compose up -d
docker compose ps
```

Ensure that Kafka is running on port `9092`.

---

## 5. Build and Run the Application

### Step 1: Build the Backend

From the Backend directory:

```powershell
mvn clean package
```

Wait until the Maven build completes successfully.

### Step 2: Install Frontend Dependencies

```powershell
cd ../Frontend
npm install
```

### Step 3: Start the Application

Return to the Capstone_Project directory:

```powershell
cd ..
powershell -ExecutionPolicy Bypass -File .\Backend\scripts\start-all.ps1
```

The startup script launches the Spring Boot services,
Eureka Discovery Server, API Gateway and Angular frontend.

Allow sufficient time for all services to initialize.

---

## 6. Application Access

| Application | URL |
|---|---|
| Angular Frontend | http://localhost:4200 |
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |

Open the Eureka Dashboard to verify service registration.

Open the Angular Frontend to access the application.

Customers and farmers can register through the
application. Administrator credentials are configured
in the backend environment file.

---

## 7. Optional Demo Data

For a fresh database, demo data can be added after
the backend services initialize the database tables.

Open the following SQL script in MySQL Workbench:

`Backend/infra/mysql/seed-demo-data.sql`

Execute the script using an authorized database account.

The script provides:

- 36 sample agricultural products
- 6 product categories
- Sample farm profiles
- Inventory and stock records

This step is optional.

---

## 8. Stop the Application

From the Capstone_Project directory:

```powershell
powershell -ExecutionPolicy Bypass -File .\Backend\scripts\stop-all.ps1
```

To stop Kafka, execute:

```powershell
cd Backend
docker compose stop
```

---

## 9. Troubleshooting

| Issue | Suggested Solution |
|---|---|
| Database connection failed | Verify MySQL service and environment credentials |
| Kafka connection failed | Verify Docker and Kafka container status |
| Backend build failed | Check Java and Maven versions |
| Frontend startup failed | Verify Node.js and installed dependencies |
| Service unavailable | Check Eureka registration and backend logs |
| Port already in use | Stop conflicting processes before restarting |

Backend logs are available in `Backend/logs/`.

---

For system design and database details, refer to:

- [System Architecture](Architecture.md)
- [Database Design](Database_Design.md)
- [Testing Report](Testing_Report.md)
