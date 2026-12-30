# AgriConnect — Quick Start

This guide provides the steps required to configure and run the AgriConnect application locally.

## Project Structure

```text
Capstone_Project/
├── Backend/
├── Frontend/
├── Documentation/
├── requirements.txt
├── .gitignore
└── README.md
```

## 1. Prerequisites

Install the required software listed in [Software Requirements](requirements.txt).

## 2. Database Configuration

- Start MySQL Server.
- Open `Backend/infra/mysql/init-databases.sql`.
- Configure the database user password and execute the SQL script.
- Copy `Backend/.env.example` to `Backend/.env`.
- Configure the database credentials, JWT secret, internal service token and admin credentials.

## 3. Start Apache Kafka

Open PowerShell from the `Capstone_Project` directory:

```powershell
cd Backend
docker compose up -d
```

Ensure Docker Desktop is running before executing the command.

## 4. Build and Run the Application

From the Backend directory, build the Maven project:

```powershell
mvn clean package
```

Wait until Maven displays `BUILD SUCCESS`.

Return to the Capstone_Project directory and install the frontend dependencies:

```powershell
cd ..
cd Frontend
npm ci
cd ..
```

Start the application:

```powershell
.\Backend\scripts\start-all.ps1
```

Wait until all backend services and the Angular frontend have started.


## 5. Application Access

| Application | URL |
|---|---|
| AgriConnect | http://localhost:4200 |
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |

## 6. Stop the Application

Stop the frontend and backend services:

```powershell
.\Backend\scripts\stop-all.ps1
```

Stop the Kafka container:

```powershell
cd Backend
docker compose stop
cd ..
```


## Detailed Setup

For complete installation instructions, database configuration and troubleshooting, refer to the [Setup Guide](Documentation/Setup_Guide.md).

For the project overview and other documentation, return to the [Main Repository](../README.md).
