const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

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

// Socket.io para el juego en tiempo real
const GameManager = require("./services/GameManager");
const gameManager = new GameManager(io);

io.on("connection", (socket) => {
  console.log(`Usuario conectado: ${socket.id}`);
  
  socket.on("joinGame", (data) => {
    gameManager.joinGame(socket, data);
  });
  
  socket.on("playCard", (data) => {
    gameManager.playCard(socket, data);
  });
  
  socket.on("truco", (data) => {
    gameManager.truco(socket, data);
  });
  
  socket.on("disconnect", () => {
    console.log(`Usuario desconectado: ${socket.id}`);
    gameManager.handleDisconnect(socket);
  });
});

// Servir archivos estáticos del frontend en producción
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/build")));
  
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/build", "index.html"));
  });
}

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🎮 Servidor de Truco corriendo en puerto ${PORT}`);
  console.log(`🌐 API disponible en http://localhost:${PORT}`);
  console.log(`🔌 Socket.io disponible en ws://localhost:${PORT}`);
});
