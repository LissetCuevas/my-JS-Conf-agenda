import React from 'react';
import { Event } from '../types';

interface EventCardProps {
  event: Event;
  isSelected: boolean;
  hasConflict: boolean;
  conflictingEvents: Event[];
  onToggle: (event: Event) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, isSelected, hasConflict, conflictingEvents, onToggle }) => {
  const getCardClasses = () => {
    let classes = 'event-card';
    if (isSelected) classes += ' selected';
    if (hasConflict) classes += ' conflict';
    if (event.type === 'lunch') classes += ' lunch';
    if (event.type === 'workshop') classes += ' workshop';
    return classes;
  };

  const getTypeEmoji = () => {
    switch (event.type) {
      case 'lunch': return '🍽️';
      case 'workshop': return '🛠️';
      case 'break': return '☕';
      default: return '🎤';
    }
  };

  return (
    <div 
      className={getCardClasses()}
      onClick={() => onToggle(event)}
    >
      {hasConflict && conflictingEvents.length > 0 && (
        <div className="conflict-banner">
          ⚠️ Conflicts with: {conflictingEvents.map(e => e.title).join(', ')}
        </div>
      )}
      <div className="event-time">
        {getTypeEmoji()} {event.startTime} - {event.endTime} ({event.duration}min)
      </div>
      <div className="event-title">{event.title}</div>
      <div className="event-speaker">👤 {event.speaker}</div>
      <div className="event-description">{event.description}</div>
    </div>
  );
};

export default EventCard;