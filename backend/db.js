const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

// Create a reusable MySQL connection pool using the environment settings.
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

// Store accounts and their user/admin roles.
const createUserTable = `CREATE TABLE IF NOT EXISTS USERS (
  ID INT AUTO_INCREMENT PRIMARY KEY,
  USERNAME VARCHAR(100) NOT NULL,
  EMAIL VARCHAR(255) NOT NULL UNIQUE,
  PASSWORD VARCHAR(255) NOT NULL,
  ROLE ENUM('admin', 'user') NOT NULL DEFAULT 'user',
  CREATED_AT TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;

// Store projects and connect each project to its owner.
const createProjectTable = `CREATE TABLE IF NOT EXISTS PROJECTS (
  ID INT AUTO_INCREMENT PRIMARY KEY,
  USER_ID INT NOT NULL,
  NAME VARCHAR(150) NOT NULL,
  DESCRIPTION TEXT NULL,
  CREATED_AT TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UPDATED_AT TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (USER_ID) REFERENCES USERS(ID)
)`;

// Store tasks, including progress, priority, due date, and project link.
const createTaskTable = `CREATE TABLE IF NOT EXISTS TASKS (
  ID INT AUTO_INCREMENT PRIMARY KEY,
  PROJECT_ID INT NOT NULL,
  TITLE VARCHAR(200) NOT NULL,
  DESCRIPTION TEXT NULL,
  STATUS ENUM('not_started', 'in_progress', 'completed') NOT NULL DEFAULT 'not_started',
  PRIORITY ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  DUE_DATE DATE NULL,
  CREATED_AT TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UPDATED_AT TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (PROJECT_ID) REFERENCES PROJECTS(ID)
)`;

// Store which tasks each user selects for focus on a particular date.
const createDailyFocusTable = `CREATE TABLE IF NOT EXISTS DAILY_FOCUS (
  ID INT AUTO_INCREMENT PRIMARY KEY,
  USER_ID INT NOT NULL,
  TASK_ID INT NOT NULL,
  FOCUS_DATE DATE NOT NULL,
  UNIQUE (USER_ID, TASK_ID, FOCUS_DATE),
  FOREIGN KEY (USER_ID) REFERENCES USERS(ID),
  FOREIGN KEY (TASK_ID) REFERENCES TASKS(ID)
)`;

// Make the pool and table definitions available to the rest of the backend.
module.exports = {
  db,
  createUserTable,
  createProjectTable,
  createTaskTable,
  createDailyFocusTable,
};
