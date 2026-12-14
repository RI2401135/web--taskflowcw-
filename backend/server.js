const { app } = require('./index.js');
const {
  db,
  createUserTable,
  createProjectTable,
  createTaskTable,
  createDailyFocusTable,
} = require('./db.js');
require('dotenv').config();

// Prepare the database tables before opening the server to visitors.
async function startServer() {
  try {
    await db.query(createUserTable);

    await db.query(createProjectTable);

    await db.query(createTaskTable);

    await db.query(createDailyFocusTable);

    const port = Number(process.env.PORT) || 5000;
    app.listen(port);
  } catch (error) {
    // Stop startup cleanly if the database setup fails.
    process.exitCode = 1;
    await db.end();
  }
}

// Run the startup steps when this file is launched.
startServer();
