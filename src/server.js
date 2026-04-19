const app = require("./app");
const { sequelize } = require("./models");
const seedUsers = require("./db/seed");

const PORT = process.env.PORT || 3000;
const DB_CONNECT_RETRIES = Number(process.env.DB_CONNECT_RETRIES || 10);
const DB_CONNECT_RETRY_DELAY_MS = Number(process.env.DB_CONNECT_RETRY_DELAY_MS || 3000);

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function connectWithRetry() {
  let attempt = 0;

  while (attempt < DB_CONNECT_RETRIES) {
    try {
      await sequelize.authenticate();
      return;
    } catch (error) {
      attempt += 1;
      const attemptsLeft = DB_CONNECT_RETRIES - attempt;
      console.error(
        `Database connection failed (attempt ${attempt}/${DB_CONNECT_RETRIES}).`,
        error.message
      );

      if (attemptsLeft === 0) {
        throw error;
      }

      await sleep(DB_CONNECT_RETRY_DELAY_MS);
    }
  }
}

async function start() {
  try {
    await connectWithRetry();
    await sequelize.sync();
    await seedUsers();

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

start();
