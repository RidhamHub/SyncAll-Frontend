import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// API Base URL Configuration
// Production backend is deployed on Render: https://syncall-backend.onrender.com
//
// For local development, comment out the PRODUCTION_API_URL line below and
// uncomment the appropriate local URL:
//   - iOS Simulator:    'http://localhost:5000/api'
//   - Android Emulator: 'http://10.0.2.2:5000/api'
//   - Physical Device:  'http://<YOUR_COMPUTER_IP>:5000/api'

const PRODUCTION_API_URL = 'https://syncall-backend.onrender.com/api';

const getApiBaseUrl = () => {
  // Always use the deployed Render backend
  return PRODUCTION_API_URL;

  // Uncomment below for local development:
  // if (Platform.OS === 'android') {
  //   return 'http://10.0.2.2:5000/api'; // Android Emulator
  // }
  // return 'http://localhost:5000/api'; // iOS Simulator / Web
};

const API_BASE_URL = getApiBaseUrl();

// Helper function to get auth token
const getAuthToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('token');
  } catch (error) {
    return null;
  }
};

// Helper function to handle 401 errors
const handleUnauthorized = async () => {
  try {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
};

// API client using fetch (React Native compatible)
const api = {
  get: async <T>(url: string, config?: { headers?: Record<string, string> }): Promise<{ data: T }> => {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config?.headers,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'GET',
      headers,
    });

    if (response.status === 401) {
      await handleUnauthorized();
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
      const error = new Error(errorData.message || 'Request failed');
      (error as any).response = { data: errorData };
      throw error;
    }

    const data = await response.json();
    return { data };
  },

  post: async <T>(
    url: string,
    data?: any,
    config?: { headers?: Record<string, string> }
  ): Promise<{ data: T }> => {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config?.headers,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    if (response.status === 401) {
      await handleUnauthorized();
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
      const error = new Error(errorData.message || 'Request failed');
      (error as any).response = { data: errorData };
      throw error;
    }

    const responseData = await response.json();
    return { data: responseData };
  },

  put: async <T>(
    url: string,
    data?: any,
    config?: { headers?: Record<string, string> }
  ): Promise<{ data: T }> => {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config?.headers,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'PUT',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    if (response.status === 401) {
      await handleUnauthorized();
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
      const error = new Error(errorData.message || 'Request failed');
      (error as any).response = { data: errorData };
      throw error;
    }

    const responseData = await response.json();
    return { data: responseData };
  },

  delete: async <T>(url: string, config?: { headers?: Record<string, string> }): Promise<{ data: T }> => {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config?.headers,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'DELETE',
      headers,
    });

    if (response.status === 401) {
      await handleUnauthorized();
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
      const error = new Error(errorData.message || 'Request failed');
      (error as any).response = { data: errorData };
      throw error;
    }

    const responseData = await response.json().catch(() => ({}));
    return { data: responseData };
  },
};

export default api;