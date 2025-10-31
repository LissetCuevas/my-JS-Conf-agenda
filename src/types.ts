export interface Event {
  id: string;
  title: string;
  speaker: string;
  description: string;
  startTime: string;
  endTime: string;
  duration: number; // in minutes
  stage: 'A' | 'B';
  day: 'Thursday' | 'Friday';
  type: 'talk' | 'workshop' | 'lunch' | 'break';
}

export interface SelectedEvent {
  eventId: string;
  event: Event;
}

export interface TimeSlot {
  time: string;
  events: Event[];
}

export interface AgendaConflict {
  timeSlot: string;
  conflictingEvents: Event[];
}