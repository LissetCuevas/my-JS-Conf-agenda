import React from 'react';
import { SelectedEvent, AgendaConflict } from '../types';
import { downloadICSFile } from '../utils';

interface SidebarProps {
  selectedEvents: SelectedEvent[];
  conflicts: AgendaConflict[];
}

const Sidebar: React.FC<SidebarProps> = ({ selectedEvents, conflicts }) => {
  const handleExport = () => {
    if (selectedEvents.length > 0) {
      downloadICSFile(selectedEvents);
    }
  };

  const groupEventsByDay = () => {
    const grouped = selectedEvents.reduce((acc, { event }) => {
      if (!acc[event.day]) {
        acc[event.day] = [];
      }
      acc[event.day].push(event);
      return acc;
    }, {} as { [key: string]: any[] });

    // Sort events by start time within each day
    Object.keys(grouped).forEach(day => {
      grouped[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });

    return grouped;
  };

  const groupedEvents = groupEventsByDay();

  return (
    <div className="sidebar">
      <h3>🗓️ Mi Agenda Personal</h3>
      
      {conflicts.length > 0 && (
        <div className="conflict-warning">
          <h4>⚠️ Conflictos Detectados</h4>
          {conflicts.map((conflict, index) => (
            <div key={index}>
              <strong>{conflict.timeSlot}</strong>
              <ul>
                {conflict.conflictingEvents.map(event => (
                  <li key={event.id}>{event.title} (Stage {event.stage})</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <div className="selected-events">
        {Object.keys(groupedEvents).length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
            🎭 Selecciona eventos para crear tu agenda personalizada
          </p>
        ) : (
          Object.entries(groupedEvents).map(([day, events]) => (
            <div key={day}>
              <h4 style={{ 
                color: 'var(--primary-purple)', 
                marginBottom: '10px',
                borderBottom: '2px solid var(--accent-yellow)',
                paddingBottom: '5px'
              }}>
                {day === 'Thursday' ? '🌮 Jueves' : '💀 Viernes'}
              </h4>
              {events.map(event => (
                <div key={event.id} className="selected-event">
                  <div style={{ fontWeight: 'bold', color: 'var(--primary-orange)' }}>
                    {event.startTime} - {event.endTime}
                  </div>
                  <div style={{ fontSize: '0.9rem' }}>{event.title}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>
                    Stage {event.stage} • {event.speaker}
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      <button 
        className="export-button"
        onClick={handleExport}
        disabled={selectedEvents.length === 0}
      >
        📅 Exportar a Calendario
      </button>
      
      <div style={{ 
        marginTop: '15px', 
        fontSize: '0.8rem', 
        textAlign: 'center', 
        color: '#666' 
      }}>
        <span className="axolotl-emoji">🦎</span>
        {selectedEvents.length} eventos seleccionados
        <span className="axolotl-emoji">🦎</span>
      </div>
    </div>
  );
};

export default Sidebar;