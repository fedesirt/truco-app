const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use(limiter);

// Importar rutas
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const gameRoutes = require("./routes/game");

// Usar rutas
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/game", gameRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Ruta raíz
app.get("/", (req, res) => {
  res.json({ 
    message: "🎮 API de Truco Argentino funcionando correctamente",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      user: "/api/user", 
      game: "/api/game"
    }
  });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Algo salió mal en el servidor" });
});

// Para desarrollo local
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`🎮 Servidor de Truco corriendo en puerto ${PORT}`);
    console.log(`🌐 API disponible en http://localhost:${PORT}`);
  });
}

// Para Vercel (serverless)
module.exports = app;
