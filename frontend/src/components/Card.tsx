import React from 'react';
import './Card.css';

interface CardProps {
  id: string;
  suit: string;
  value: string;
  power: number;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
}

const Card: React.FC<CardProps> = ({ 
  id, 
  suit, 
  value, 
  power, 
  onClick, 
  selected = false, 
  disabled = false,
  className = ''
}) => {
  const getSuitSymbol = (suit: string) => {
    switch (suit) {
      case 'espadas': return '♠';
      case 'bastos': return '♣';
      case 'oros': return '♦';
      case 'copas': return '♥';
      default: return '?';
    }
  };

  const getSuitColor = (suit: string) => {
    return suit === 'espadas' || suit === 'bastos' ? 'black' : 'red';
  };

  const getDisplayValue = (value: string) => {
    switch (value) {
      case '1': return 'A';
      case '11': return 'J';
      case '12': return 'Q';
      default: return value;
    }
  };

  const handleClick = () => {
    if (!disabled && onClick) {
      onClick();
    }
  };

  return (
    <div 
      className={`card ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''} ${className}`}
      onClick={handleClick}
      data-card-id={id}
      data-power={power}
    >
      <div className="card-inner">
        <div className="card-corner top-left">
          <div className="card-value">{getDisplayValue(value)}</div>
          <div className={`card-suit ${getSuitColor(suit)}`}>
            {getSuitSymbol(suit)}
          </div>
        </div>
        
        <div className="card-center">
          <div className={`card-suit-large ${getSuitColor(suit)}`}>
            {getSuitSymbol(suit)}
          </div>
        </div>
        
        <div className="card-corner bottom-right">
          <div className="card-value">{getDisplayValue(value)}</div>
          <div className={`card-suit ${getSuitColor(suit)}`}>
            {getSuitSymbol(suit)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;
