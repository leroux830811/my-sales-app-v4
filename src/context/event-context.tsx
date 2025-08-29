
"use client";

import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import type { AppEvent } from '@/lib/data';
import { events as initialEvents } from '@/lib/data';
import useLocalStorage from '@/hooks/use-local-storage';

type EventContextType = {
  events: AppEvent[];
  setEvents: React.Dispatch<React.SetStateAction<AppEvent[]>>;
  addEvent: (event: Omit<AppEvent, 'id'>) => void;
  deleteEvent: (eventId: string) => void;
};

const EventContext = createContext<EventContextType | undefined>(undefined);

export function EventProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useLocalStorage<AppEvent[]>('events', initialEvents);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'events' && event.newValue) {
        setEvents(JSON.parse(event.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [setEvents]);

  const addEvent = (event: Omit<AppEvent, 'id'>) => {
    const newEvent: AppEvent = {
      ...event,
      id: `event-${Date.now()}`,
    };
    setEvents(prev => [...prev, newEvent].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  };

  const deleteEvent = (eventId: string) => {
    setEvents(prev => prev.filter(e => e.id !== eventId));
  }

  return (
    <EventContext.Provider value={{ events, setEvents, addEvent, deleteEvent }}>
      {children}
    </EventContext.Provider>
  );
}

export function useEvents() {
  const context = useContext(EventContext);
  if (context === undefined) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
}
