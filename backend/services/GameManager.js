class GameManager {
  constructor(io) {
    this.io = io;
    this.games = new Map();
    this.players = new Map();
    this.deck = this.createDeck();
  }

  createDeck() {
    const suits = ['espadas', 'bastos', 'oros', 'copas'];
    const values = ['1', '2', '3', '4', '5', '6', '7', '10', '11', '12'];
    const deck = [];

    suits.forEach(suit => {
      values.forEach(value => {
        deck.push({
          suit,
          value,
          id: `${value}_${suit}`,
          power: this.getCardPower(value, suit)
        });
      });
    });

    return this.shuffleDeck(deck);
  }

  getCardPower(value, suit) {
    // Sistema de poder de cartas del truco argentino
    const powerMap = {
      '1_espadas': 14, // Ancho de espadas
      '1_bastos': 13,  // Ancho de bastos
      '7_espadas': 12, // Siete de espadas
      '7_oros': 11,    // Siete de oros
      '3': 10,
      '2': 9,
      '1': 8,
      '12': 7,
      '11': 6,
      '10': 5,
      '7': 4,
      '6': 3,
      '5': 2,
      '4': 1
    };

    if (value === '1' && (suit === 'espadas' || suit === 'bastos')) {
      return powerMap[`1_${suit}`];
    }
    if (value === '7' && (suit === 'espadas' || suit === 'oros')) {
      return powerMap[`7_${suit}`];
    }
    return powerMap[value] || 0;
  }

  shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  createGame(gameId, name, maxPlayers = 4, creator) {
    const game = {
      id: gameId,
      name,
      maxPlayers,
      creator,
      players: [],
      status: 'waiting',
      deck: this.shuffleDeck([...this.deck]),
      currentTurn: null,
      round: 1,
      score: { team1: 0, team2: 0 },
      table: [],
      trucoLevel: 0, // 0: sin truco, 1: truco, 2: retruco, 3: vale cuatro
      lastAction: null
    };

    this.games.set(gameId, game);
    return game;
  }

  joinGame(socket, data) {
    const { gameId, username } = data;
    const game = this.games.get(gameId);

    if (!game) {
      socket.emit('error', { message: 'Partida no encontrada' });
      return;
    }

    if (game.players.length >= game.maxPlayers) {
      socket.emit('error', { message: 'Partida llena' });
      return;
    }

    if (game.status !== 'waiting') {
      socket.emit('error', { message: 'Partida ya comenzó' });
      return;
    }

    // Agregar jugador
    const player = {
      id: socket.id,
      username,
      socket,
      team: game.players.length % 2 === 0 ? 1 : 2,
      cards: [],
      ready: false
    };

    game.players.push(player);
    this.players.set(socket.id, { gameId, player });

    // Unir socket a la sala del juego
    socket.join(gameId);

    // Notificar a todos los jugadores
    this.io.to(gameId).emit('playerJoined', {
      player: { id: player.id, username: player.username, team: player.team },
      players: game.players.map(p => ({ id: p.id, username: p.username, team: p.team }))
    });

    // Si la partida está llena, comenzar
    if (game.players.length === game.maxPlayers) {
      this.startGame(gameId);
    }
  }

  startGame(gameId) {
    const game = this.games.get(gameId);
    if (!game) return;

    game.status = 'playing';
    game.currentTurn = game.players[0].id;

    // Repartir cartas
    game.players.forEach(player => {
      player.cards = game.deck.splice(0, 3);
    });

    // Notificar inicio del juego
    this.io.to(gameId).emit('gameStarted', {
      gameId,
      players: game.players.map(p => ({ id: p.id, username: p.username, team: p.team, cards: p.cards.length })),
      currentTurn: game.currentTurn,
      round: game.round,
      score: game.score
    });

    // Enviar cartas a cada jugador
    game.players.forEach(player => {
      player.socket.emit('dealCards', {
        cards: player.cards,
        gameId
      });
    });
  }

  playCard(socket, data) {
    const { gameId, cardId } = data;
    const playerInfo = this.players.get(socket.id);
    
    if (!playerInfo || playerInfo.gameId !== gameId) {
      socket.emit('error', { message: 'No estás en esta partida' });
      return;
    }

    const game = this.games.get(gameId);
    if (!game || game.status !== 'playing') {
      socket.emit('error', { message: 'Partida no activa' });
      return;
    }

    if (game.currentTurn !== socket.id) {
      socket.emit('error', { message: 'No es tu turno' });
      return;
    }

    const player = game.players.find(p => p.id === socket.id);
    const card = player.cards.find(c => c.id === cardId);

    if (!card) {
      socket.emit('error', { message: 'Carta no válida' });
      return;
    }

    // Jugar carta
    player.cards = player.cards.filter(c => c.id !== cardId);
    game.table.push({
      card,
      playerId: socket.id,
      username: player.username
    });

    // Notificar carta jugada
    this.io.to(gameId).emit('cardPlayed', {
      card: { suit: card.suit, value: card.value },
      playerId: socket.id,
      username: player.username
    });

    // Verificar si se completó la mano
    if (game.table.length === game.players.length) {
      this.evaluateHand(gameId);
    } else {
      // Siguiente turno
      this.nextTurn(gameId);
    }
  }

  truco(socket, data) {
    const { gameId, level } = data;
    const playerInfo = this.players.get(socket.id);
    
    if (!playerInfo || playerInfo.gameId !== gameId) {
      socket.emit('error', { message: 'No estás en esta partida' });
      return;
    }

    const game = this.games.get(gameId);
    if (!game || game.status !== 'playing') {
      socket.emit('error', { message: 'Partida no activa' });
      return;
    }

    if (game.trucoLevel >= level) {
      socket.emit('error', { message: 'Nivel de truco inválido' });
      return;
    }

    game.trucoLevel = level;
    game.lastAction = { type: 'truco', level, playerId: socket.id };

    // Notificar truco
    this.io.to(gameId).emit('trucoCalled', {
      level,
      playerId: socket.id,
      gameId
    });

    // Pausar el juego para respuestas
    game.status = 'waitingResponse';
  }

  evaluateHand(gameId) {
    const game = this.games.get(gameId);
    if (!game) return;

    // Evaluar ganador de la mano
    const winningCard = game.table.reduce((winner, current) => {
      return current.card.power > winner.card.power ? current : winner;
    });

    // Asignar puntos
    const points = game.trucoLevel > 0 ? game.trucoLevel : 1;
    const winningTeam = game.players.find(p => p.id === winningCard.playerId).team;
    
    if (winningTeam === 1) {
      game.score.team1 += points;
    } else {
      game.score.team2 += points;
    }

    // Notificar resultado de la mano
    this.io.to(gameId).emit('handResult', {
      winner: winningCard,
      points,
      score: game.score
    });

    // Limpiar mesa
    game.table = [];
    game.trucoLevel = 0;
    game.lastAction = null;

    // Verificar si alguien ganó
    if (game.score.team1 >= 30 || game.score.team2 >= 30) {
      this.endGame(gameId);
    } else {
      // Nueva mano
      game.round++;
      this.dealNewHand(gameId);
    }
  }

  dealNewHand(gameId) {
    const game = this.games.get(gameId);
    if (!game) return;

    // Repartir nuevas cartas
    game.players.forEach(player => {
      player.cards = game.deck.splice(0, 3);
    });

    // Resetear turno
    game.currentTurn = game.players[0].id;

    // Notificar nueva mano
    this.io.to(gameId).emit('newHand', {
      round: game.round,
      currentTurn: game.currentTurn,
      score: game.score
    });

    // Enviar cartas a cada jugador
    game.players.forEach(player => {
      player.socket.emit('dealCards', {
        cards: player.cards,
        gameId
      });
    });
  }

  nextTurn(gameId) {
    const game = this.games.get(gameId);
    if (!game) return;

    const currentIndex = game.players.findIndex(p => p.id === game.currentTurn);
    const nextIndex = (currentIndex + 1) % game.players.length;
    game.currentTurn = game.players[nextIndex].id;

    this.io.to(gameId).emit('turnChanged', {
      currentTurn: game.currentTurn
    });
  }

  endGame(gameId) {
    const game = this.games.get(gameId);
    if (!game) return;

    const winner = game.score.team1 >= 30 ? 1 : 2;
    game.status = 'finished';

    this.io.to(gameId).emit('gameEnded', {
      winner,
      finalScore: game.score,
      gameId
    });

    // Limpiar recursos
    this.games.delete(gameId);
    game.players.forEach(player => {
      this.players.delete(player.id);
    });
  }

  handleDisconnect(socket) {
    const playerInfo = this.players.get(socket.id);
    if (!playerInfo) return;

    const game = this.games.get(playerInfo.gameId);
    if (!game) return;

    // Remover jugador
    game.players = game.players.filter(p => p.id !== socket.id);
    this.players.delete(socket.id);

    if (game.players.length === 0) {
      // No quedan jugadores, eliminar partida
      this.games.delete(playerInfo.gameId);
    } else if (game.status === 'playing') {
      // Pausar partida
      game.status = 'paused';
      this.io.to(playerInfo.gameId).emit('playerDisconnected', {
        playerId: socket.id,
        message: 'Un jugador se desconectó. La partida está pausada.'
      });
    }
  }
}

module.exports = GameManager;
