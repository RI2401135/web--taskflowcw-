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
    console.log('Users table is ready.');

    await db.query(createProjectTable);
    console.log('Projects table is ready.');

    await db.query(createTaskTable);
    console.log('Tasks table is ready.');

    await db.query(createDailyFocusTable);
    console.log('Daily focus table is ready.');

    const port = Number(process.env.PORT) || 5000;
    const hostname = process.env.HOSTNAME || 'localhost';

    app.listen(port, hostname, () => {
      console.log(`TaskFlow server is running at http://${hostname}:${port}`);
    });
  } catch (error) {
    console.error('Could not start TaskFlow because database setup failed:', error.message);
    process.exitCode = 1;
    await db.end();
  }
}

startServer();
