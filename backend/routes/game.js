const express = require("express");
const router = express.Router();

// Middleware para validar token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token requerido" });
  }

  const jwt = require("jsonwebtoken");
  jwt.verify(token, process.env.JWT_SECRET || "truco_secret_key", (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Token inválido" });
    }
    req.user = user;
    next();
  });
};

// Obtener partidas disponibles
router.get("/available", authenticateToken, (req, res) => {
  // En una implementación real, obtener desde GameManager
  res.json({
    games: [
      {
        id: "game1",
        name: "Sala Pública 1",
        players: 2,
        maxPlayers: 4,
        status: "waiting"
      },
      {
        id: "game2", 
        name: "Sala Pública 2",
        players: 1,
        maxPlayers: 4,
        status: "waiting"
      }
    ]
  });
});

// Crear nueva partida
router.post("/create", authenticateToken, (req, res) => {
  const { name, maxPlayers = 4, isPrivate = false } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: "Nombre de partida es requerido" });
  }

  // En una implementación real, crear en GameManager
  const gameId = `game_${Date.now()}`;
  
  res.status(201).json({
    message: "Partida creada exitosamente",
    game: {
      id: gameId,
      name,
      maxPlayers,
      isPrivate,
      creator: req.user.userId,
      status: "waiting",
      players: [req.user.userId]
    }
  });
});

// Unirse a una partida
router.post("/join/:gameId", authenticateToken, (req, res) => {
  const { gameId } = req.params;
  
  // En una implementación real, verificar en GameManager
  res.json({
    message: "Te has unido a la partida",
    gameId,
    playerId: req.user.userId
  });
});

// Obtener estado de la partida
router.get("/:gameId/status", authenticateToken, (req, res) => {
  const { gameId } = req.params;
  
  // En una implementación real, obtener desde GameManager
  res.json({
    gameId,
    status: "playing",
    currentTurn: req.user.userId,
    players: [
      { id: req.user.userId, username: req.user.username, cards: 3 }
    ],
    table: [],
    round: 1,
    score: { team1: 0, team2: 0 }
  });
});

// Obtener ranking de jugadores
router.get("/ranking", authenticateToken, (req, res) => {
  // En una implementación real, obtener desde base de datos
  res.json({
    ranking: [
      {
        position: 1,
        username: "TrucoMaster",
        gamesWon: 150,
        winRate: "85%"
      },
      {
        position: 2,
        username: "CartaLoca",
        gamesWon: 120,
        winRate: "78%"
      }
    ]
  });
});

// Obtener reglas del juego
router.get("/rules", (req, res) => {
  res.json({
    rules: {
      objective: "Ser el primer equipo en llegar a 30 puntos",
      scoring: {
        "ganar mano": 1,
        "truco": 2,
        "retruco": 3,
        "vale cuatro": 4
      },
      specialCards: {
        "ancho de espadas": "Mayor carta del juego",
        "ancho de bastos": "Segunda mayor carta",
        "siete de espadas": "Tercera mayor carta",
        "siete de oros": "Cuarta mayor carta"
      }
    }
  });
});

module.exports = router;
