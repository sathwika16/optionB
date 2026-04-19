const express = require("express");
const requestRoutes = require("./routes/requestRoutes");
const { sequelize } = require("./models");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/health/db", async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.json({ status: "ok", database: "up" });
  } catch (error) {
    return res.status(503).json({ status: "degraded", database: "down" });
  }
});

app.use("/api/requests", requestRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);
  return res.status(500).json({ error: "Internal server error" });
});

module.exports = app;
