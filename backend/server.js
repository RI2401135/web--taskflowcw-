const { app } = require('./index.js');
const {
  db,
  createUserTable,
  createProjectTable,
  createTaskTable,
  createDailyFocusTable,
} = require('./db.js');
require('dotenv').config();

async function startServer() {
  try {
    await db.query(createUserTable);

    await db.query(createProjectTable);

    await db.query(createTaskTable);

    await db.query(createDailyFocusTable);

    const port = Number(process.env.PORT) || 5000;
    const hostname = process.env.HOSTNAME || 'localhost';

    app.listen(port, hostname);
  } catch (error) {
    process.exitCode = 1;
    await db.end();
  }
}

startServer();
