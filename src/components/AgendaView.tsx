import React, { useState, useMemo } from 'react';
import { Event, SelectedEvent } from '../types';
import { realEvents } from '../eventData';
import { findConflicts } from '../utils';
import EventCard from './EventCard';
import Sidebar from './Sidebar';

const AgendaView: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<'Thursday' | 'Friday'>('Thursday');
  const [selectedEvents, setSelectedEvents] = useState<SelectedEvent[]>([]);

  const dayEvents = useMemo(() => {
    return realEvents.filter(event => event.day === selectedDay);
  }, [selectedDay]);

  const stageAEvents = useMemo(() => {
    return dayEvents.filter(event => event.stage === 'A');
  }, [dayEvents]);

  const stageBEvents = useMemo(() => {
    return dayEvents.filter(event => event.stage === 'B');
  }, [dayEvents]);

  const conflicts = useMemo(() => {
    return findConflicts(selectedEvents);
  }, [selectedEvents]);

  const isEventSelected = (eventId: string): boolean => {
    return selectedEvents.some(selected => selected.eventId === eventId);
  };

  const getEventConflicts = (event: Event): Event[] => {
    if (!isEventSelected(event.id)) return [];
    
    const conflictingEvents: Event[] = [];
    const eventStart = parseTime(event.startTime);
    const eventEnd = parseTime(event.endTime);

    selectedEvents.forEach(({ event: selectedEvent }) => {
      if (selectedEvent.id !== event.id && selectedEvent.day === event.day) {
        const selectedStart = parseTime(selectedEvent.startTime);
        const selectedEnd = parseTime(selectedEvent.endTime);

        // Check for overlap
        if (eventStart < selectedEnd && eventEnd > selectedStart) {
          conflictingEvents.push(selectedEvent);
        }
      }
    });

    return conflictingEvents;
  };

  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const handleEventToggle = (event: Event) => {
    setSelectedEvents(prev => {
      const isSelected = prev.some(selected => selected.eventId === event.id);
      
      if (isSelected) {
        // Remove event
        return prev.filter(selected => selected.eventId !== event.id);
      } else {
        // Add event
        return [...prev, { eventId: event.id, event }];
      }
    });
  };

  return (
    <div className="main-container">
      <div className="agenda-section">
        <div className="day-tabs">
          <button 
            className={`day-tab ${selectedDay === 'Thursday' ? 'active' : ''}`}
            onClick={() => setSelectedDay('Thursday')}
          >
            🌮 Jueves - Día 1
          </button>
          <button 
            className={`day-tab ${selectedDay === 'Friday' ? 'active' : ''}`}
            onClick={() => setSelectedDay('Friday')}
          >
            💀 Viernes - Día 2
          </button>
        </div>

        <div className="stage-container">
          <div className="stage-column">
            <div className="stage-header">
              🎭 Stage A
            </div>
            {stageAEvents.map(event => {
              const conflictingEvents = getEventConflicts(event);
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  isSelected={isEventSelected(event.id)}
                  hasConflict={conflictingEvents.length > 0}
                  conflictingEvents={conflictingEvents}
                  onToggle={handleEventToggle}
                />
              );
            })}
          </div>

          <div className="stage-column">
            <div className="stage-header">
              🎪 Stage B
            </div>
            {stageBEvents.map(event => {
              const conflictingEvents = getEventConflicts(event);
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  isSelected={isEventSelected(event.id)}
                  hasConflict={conflictingEvents.length > 0}
                  conflictingEvents={conflictingEvents}
                  onToggle={handleEventToggle}
                />
              );
            })}
          </div>
        </div>
      </div>

      <Sidebar 
        selectedEvents={selectedEvents}
        conflicts={conflicts}
      />
    </div>
  );
};

export default AgendaView;