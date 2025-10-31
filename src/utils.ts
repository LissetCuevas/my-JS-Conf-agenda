import { Event, AgendaConflict, SelectedEvent } from './types';

export const findConflicts = (selectedEvents: SelectedEvent[]): AgendaConflict[] => {
  const conflicts: AgendaConflict[] = [];
  const timeSlots: { [key: string]: Event[] } = {};

  // Group events by time slots
  selectedEvents.forEach(({ event }) => {
    const timeKey = `${event.day}-${event.startTime}-${event.endTime}`;
    if (!timeSlots[timeKey]) {
      timeSlots[timeKey] = [];
    }
    timeSlots[timeKey].push(event);
  });

  // Find overlapping events
  selectedEvents.forEach(({ event }) => {
    selectedEvents.forEach(({ event: otherEvent }) => {
      if (event.id !== otherEvent.id && event.day === otherEvent.day) {
        const eventStart = parseTime(event.startTime);
        const eventEnd = parseTime(event.endTime);
        const otherStart = parseTime(otherEvent.startTime);
        const otherEnd = parseTime(otherEvent.endTime);

        // Check for overlap
        if (eventStart < otherEnd && eventEnd > otherStart) {
          const conflictKey = `${event.day}-${Math.min(eventStart, otherStart)}-${Math.max(eventEnd, otherEnd)}`;
          const existingConflict = conflicts.find(c => c.timeSlot === conflictKey);
          
          if (!existingConflict) {
            conflicts.push({
              timeSlot: `${event.day} ${formatTime(Math.min(eventStart, otherStart))} - ${formatTime(Math.max(eventEnd, otherEnd))}`,
              conflictingEvents: [event, otherEvent]
            });
          }
        }
      }
    });
  });

  return conflicts;
};

const parseTime = (timeStr: string): number => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

const formatTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

export const generateICSFile = (selectedEvents: SelectedEvent[]): string => {
  const now = new Date();
  const year = now.getFullYear();
  
  // Conference dates (assuming current year)
  const thursdayDate = new Date(year, 10, 2); // November 2nd (Day of the Dead theme)
  const fridayDate = new Date(year, 10, 3);   // November 3rd

  let icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JS Conf Mexico//Agenda App//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:JS Conf Mexico 2024',
    'X-WR-TIMEZONE:America/Mexico_City',
    'X-WR-CALDESC:JavaScript Conference Mexico - Day of the Dead Edition'
  ];

  selectedEvents.forEach(({ event }) => {
    const eventDate = event.day === 'Thursday' ? thursdayDate : fridayDate;
    const [startHours, startMinutes] = event.startTime.split(':').map(Number);
    const [endHours, endMinutes] = event.endTime.split(':').map(Number);
    
    const startDateTime = new Date(eventDate);
    startDateTime.setHours(startHours, startMinutes, 0, 0);
    
    const endDateTime = new Date(eventDate);
    endDateTime.setHours(endHours, endMinutes, 0, 0);
    
    const formatDateTime = (date: Date): string => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    icsContent.push(
      'BEGIN:VEVENT',
      `UID:${event.id}@jsconfmexico.org`,
      `DTSTART:${formatDateTime(startDateTime)}`,
      `DTEND:${formatDateTime(endDateTime)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description}\\n\\nSpeaker: ${event.speaker}\\nStage: ${event.stage}`,
      `LOCATION:Stage ${event.stage} - JS Conf Mexico`,
      'STATUS:CONFIRMED',
      'TRANSP:OPAQUE',
      'END:VEVENT'
    );
  });

  icsContent.push('END:VCALENDAR');
  return icsContent.join('\r\n');
};

export const downloadICSFile = (selectedEvents: SelectedEvent[]): void => {
  const icsContent = generateICSFile(selectedEvents);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'js-conf-mexico-agenda.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};