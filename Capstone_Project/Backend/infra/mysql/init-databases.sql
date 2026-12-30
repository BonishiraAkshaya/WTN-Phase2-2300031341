-- =============================================================================
-- AgriConnect — MySQL 8.0 Schema Initialization Script
-- Run once as a MySQL admin user (e.g., root):
--   1. Replace REPLACE_WITH_STRONG_PASSWORD with your chosen app DB password.
--   2. Execute: mysql -u root -p < infra/mysql/init-databases.sql
--   3. Store the exact same password in your local .env as MYSQL_APP_PASSWORD.
--
-- NEVER commit real passwords to this file.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS agri_auth          CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS agri_users         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS agri_farmers       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS agri_products      CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS agri_inventory     CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS agri_orders        CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS agri_payments      CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS agri_notifications CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create dedicated least-privilege application user (never use root in services)
CREATE USER IF NOT EXISTS 'agriconnect_app'@'localhost'
    IDENTIFIED BY 'REPLACE_WITH_STRONG_PASSWORD';

GRANT ALL PRIVILEGES ON agri_auth.*          TO 'agriconnect_app'@'localhost';
GRANT ALL PRIVILEGES ON agri_users.*         TO 'agriconnect_app'@'localhost';
GRANT ALL PRIVILEGES ON agri_farmers.*       TO 'agriconnect_app'@'localhost';
GRANT ALL PRIVILEGES ON agri_products.*      TO 'agriconnect_app'@'localhost';
GRANT ALL PRIVILEGES ON agri_inventory.*     TO 'agriconnect_app'@'localhost';
GRANT ALL PRIVILEGES ON agri_orders.*        TO 'agriconnect_app'@'localhost';
GRANT ALL PRIVILEGES ON agri_payments.*      TO 'agriconnect_app'@'localhost';
GRANT ALL PRIVILEGES ON agri_notifications.* TO 'agriconnect_app'@'localhost';

FLUSH PRIVILEGES;

-- Verify schemas created
SHOW DATABASES LIKE 'agri_%';
