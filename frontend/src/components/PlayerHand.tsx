import React from 'react';
import CardComponent from './Card';
import './PlayerHand.css';

interface CardData {
  id: string;
  suit: string;
  value: string;
  power: number;
}

interface PlayerHandProps {
  cards: CardData[];
  selectedCard: string | null;
  onCardClick: (cardId: string) => void;
  isMyTurn: boolean;
}

const PlayerHand: React.FC<PlayerHandProps> = ({ 
  cards, 
  selectedCard, 
  onCardClick, 
  isMyTurn 
}) => {
  if (cards.length === 0) {
    return (
      <div className="player-hand empty">
        <div className="hand-placeholder">
          <p>No tienes cartas</p>
        </div>
      </div>
    );
  }

  return (
    <div className="player-hand">
      <div className="hand-header">
        <h3>🃏 Tu Mano</h3>
        <span className="cards-count">
          {cards.length} carta{cards.length !== 1 ? 's' : ''}
        </span>
      </div>
      
      <div className="hand-cards">
        {cards.map((card, index) => (
          <div 
            key={card.id} 
            className={`card-wrapper ${selectedCard === card.id ? 'selected' : ''}`}
            style={{
              transform: `rotate(${(index - (cards.length - 1) / 2) * 5}deg) translateY(${selectedCard === card.id ? '-20px' : '0'})`
            }}
          >
            <CardComponent
              id={card.id}
              suit={card.suit}
              value={card.value}
              power={card.power}
              onClick={() => onCardClick(card.id)}
              selected={selectedCard === card.id}
              disabled={!isMyTurn}
              className="hand-card"
            />
          </div>
        ))}
      </div>
      
      {selectedCard && (
        <div className="selected-card-info">
          <p>Carta seleccionada: {cards.find(c => c.id === selectedCard)?.value} de {cards.find(c => c.id === selectedCard)?.suit}</p>
        </div>
      )}
      
      {!isMyTurn && (
        <div className="turn-indicator">
          <p>⏳ Esperando tu turno...</p>
        </div>
      )}
    </div>
  );
};

export default PlayerHand;
