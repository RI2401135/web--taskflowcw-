# TaskFlow

TaskFlow is a coursework web application for managing personal projects and tasks. Users can create and edit projects and tasks, set task priorities and due dates, receive overdue warnings, and choose up to three focus tasks for a date. Administrators can view basic statistics and manage user accounts.

## Project folders

- `backend/` contains the Node.js and Express API and the MySQL database setup.
- `frontend/` contains the HTML, CSS, and JavaScript pages.

## Third-party packages

The backend uses `express` for API routes, `mysql2` for MySQL, `bcrypt` for password hashing, `jsonwebtoken` for login tokens, `cookie-parser` for cookies, `cors` for frontend access, `dotenv` for environment settings, and `express-rate-limit` to limit repeated requests.

## Run locally

Install Node.js and MySQL. Create the database listed in `backend/.env.example`, copy that file to `backend/.env`, and enter your local database and JWT settings. Open a terminal in `backend/`, run `npm install`, then run `npm start`. Use Live Server to open `frontend/index.html`. The backend creates the application tables when it starts. Keep `backend/.env` private and do not commit it.
