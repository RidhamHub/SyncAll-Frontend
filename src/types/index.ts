export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface Event {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  category: 'School' | 'Work' | 'Personal';
  location?: string;
  date: string;
  endDate?: string;
  reminderTime?: string;
  status: 'Pending' | 'Completed';
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface EventState {
  events: Event[];
  loading: boolean;
  error: string | null;
  selectedEvent: Event | null;
}

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
  AddEvent: undefined;
  Calendar: undefined;
  Tasks: undefined;
  Settings: undefined;
};
