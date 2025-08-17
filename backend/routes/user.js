const express = require("express");
const router = express.Router();

// Middleware para validar token (importado desde auth.js)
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

// Obtener perfil del usuario
router.get("/profile", authenticateToken, (req, res) => {
  // En una implementación real, buscar en base de datos
  res.json({
    user: {
      id: req.user.userId,
      username: req.user.username,
      stats: {
        gamesPlayed: 0,
        gamesWon: 0,
        trucosCalled: 0,
        winRate: "0%"
      }
    }
  });
});

// Actualizar perfil del usuario
router.put("/profile", authenticateToken, (req, res) => {
  const { username, email } = req.body;
  
  if (!username && !email) {
    return res.status(400).json({ error: "Al menos un campo es requerido" });
  }

  // En una implementación real, actualizar en base de datos
  res.json({
    message: "Perfil actualizado exitosamente",
    user: {
      id: req.user.userId,
      username: username || req.user.username,
      email: email || req.user.email
    }
  });
});

// Obtener estadísticas del usuario
router.get("/stats", authenticateToken, (req, res) => {
  // En una implementación real, calcular desde base de datos
  res.json({
    stats: {
      gamesPlayed: 0,
      gamesWon: 0,
      trucosCalled: 0,
      winRate: "0%",
      averageScore: 0,
      bestScore: 0
    }
  });
});

// Obtener historial de partidas
router.get("/history", authenticateToken, (req, res) => {
  // En una implementación real, obtener desde base de datos
  res.json({
    games: []
  });
});

module.exports = router;
