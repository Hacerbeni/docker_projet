require("dotenv").config();
const express = require("express");
const pool = require("./config/database");
const userRoutes = require("./routes/user.routes");

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "API Express + PostgreSQL" });
});

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "error", database: "disconnected" });
  }
});

app.use("/api/users", userRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route introuvable" });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Erreur interne du serveur" });
});

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Serveur demarre sur le port ${PORT}`);
});

module.exports = { app, server };
