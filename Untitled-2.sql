-- Step 1: Create the database if it doesn't already exist.
-- The user requested to use the 'sys' database.
-- NOTE: 'sys' is a system database. It's generally recommended to use a dedicated database for applications.

-- Step 1: Switch to the 'sys' database.
USE sys;

-- Step 2: Create the 'journals' table inside the 'sys' database.
CREATE TABLE IF NOT EXISTS `journals` (
    id VARCHAR(255) PRIMARY KEY,
    title_ar VARCHAR(255) NOT NULL,
    title_en VARCHAR(255),
    faculty VARCHAR(255),
    issn VARCHAR(50),
    description TEXT,
    external_link VARCHAR(2048),
    logo LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);