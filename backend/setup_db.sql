-- Run this once to create the database and user
-- psql -U postgres -f setup_db.sql

CREATE USER agentflow_user WITH PASSWORD 'agentflow_pass_2024';
CREATE DATABASE agentflow_db OWNER agentflow_user;
GRANT ALL PRIVILEGES ON DATABASE agentflow_db TO agentflow_user;

-- Connect to the database and grant schema privileges
\c agentflow_db
GRANT ALL ON SCHEMA public TO agentflow_user;
