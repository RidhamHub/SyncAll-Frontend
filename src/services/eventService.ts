import api from './api';
import { Event } from '../types';

export interface CreateEventData {
  title: string;
  description?: string;
  category: 'School' | 'Work' | 'Personal';
  location?: string;
  date: string;
  endDate?: string;
  reminderTime?: string;
}

export interface UpdateEventData {
  title?: string;
  description?: string;
  category?: 'School' | 'Work' | 'Personal';
  location?: string;
  date?: string;
  endDate?: string;
  reminderTime?: string;
  status?: 'Pending' | 'Completed';
}

export const eventService = {
  createEvent: async (data: CreateEventData): Promise<{ success: boolean; event: Event }> => {
    const response = await api.post<{ success: boolean; event: Event }>('/events', data);
    return response.data;
  },

  getEvents: async (params?: {
    category?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{ success: boolean; events: Event[]; count: number }> => {
    // Build query string from params
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);

    const queryString = queryParams.toString();
    const url = queryString ? `/events?${queryString}` : '/events';

    const response = await api.get<{ success: boolean; events: Event[]; count: number }>(url);
    return response.data;
  },

  getEventById: async (id: string): Promise<{ success: boolean; event: Event }> => {
    const response = await api.get<{ success: boolean; event: Event }>(`/events/${id}`);
    return response.data;
  },

  updateEvent: async (
    id: string,
    data: UpdateEventData
  ): Promise<{ success: boolean; event: Event }> => {
    const response = await api.put<{ success: boolean; event: Event }>(`/events/${id}`, data);
    return response.data;
  },

  deleteEvent: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete<{ success: boolean; message: string }>(`/events/${id}`);
    return response.data;
  },
};
