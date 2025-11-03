import { AppContextType, AppSettings, AuthState, Consumer, User } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, ReactNode, useContext, useEffect, useReducer } from 'react';
import { Platform } from 'react-native';

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppState {
  auth: AuthState;
  consumers: Consumer[];
  settings: AppSettings;
}

type AppAction =
  | { type: 'SET_AUTH'; payload: AuthState }
  | { type: 'SET_CONSUMERS'; payload: Consumer[] }
  | { type: 'UPDATE_CONSUMER'; payload: Consumer }
  | { type: 'SET_SETTINGS'; payload: AppSettings }
  | { type: 'LOGOUT' };

const initialState: AppState = {
  auth: {
    isAuthenticated: false,
    user: null,
    loading: true,
  },
  consumers: [],
  settings: {
    ratePerCubicMeter: 15.0,
    printerConnected: false,
  },
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_AUTH':
      return { ...state, auth: action.payload };
    case 'SET_CONSUMERS':
      return { ...state, consumers: action.payload };
    case 'UPDATE_CONSUMER':
      return {
        ...state,
        consumers: state.consumers.map(consumer =>
          consumer.id === action.payload.id ? action.payload : consumer
        ),
      };
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload };
    case 'LOGOUT':
      return {
        ...state,
        auth: { isAuthenticated: false, user: null, loading: false },
      };
    default:
      return state;
  }
};

// Mock data for demonstration
const mockConsumers: Consumer[] = [
  {
    id: '1',
    name: 'Micheal Daabay',
    address: 'Zone 1000 Wao Lanao del Sur',
    meterNumber: 'WM001',
    lastReading: 150,
    isRead: false,
    billingHistory: [
      {
        id: 'b1',
        consumerId: '1',
        previousReading: 120,
        currentReading: 150,
        usage: 30,
        amount: 450,
        date: '2024-01-01',
        isPaid: true,
      },
    ],
  },
  {
    id: '2',
    name: 'Alfonso Galceran',
    address: 'Zone 2000 Wao Lanao del Sur',
    meterNumber: 'WM002',
    lastReading: 200,
    currentReading: 225,
    readingDate: '2024-01-15',
    isRead: true,
    billingHistory: [
      {
        id: 'b2',
        consumerId: '2',
        previousReading: 175,
        currentReading: 200,
        usage: 25,
        amount: 375,
        date: '2024-01-01',
        isPaid: false,
      },
    ],
  },
  {
    id: '3',
    name: 'Rich Lambatan',
    address: 'Zone 3000 Wao',
    meterNumber: 'WM003',
    lastReading: 100,
    isRead: false,
    billingHistory: [],
  },
  {
    id: '4',
    name: 'Joseph Lester Bacsarsa',
    address: 'Zone 4000 Wao Lanao del Sur',
    meterNumber: 'WM004',
    lastReading: 180,
    currentReading: 195,
    readingDate: '2024-01-15',
    isRead: true,
    billingHistory: [],
  },
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

 useEffect(() => {
  const resetData = async () => {
    // 🧼 Clear old local storage data once
    await AsyncStorage.removeItem('consumers');
    await AsyncStorage.removeItem('settings'); // optional

    // 🧠 Then reinitialize app with new mock data
    await initializeApp();
  };

  resetData();
}, []);

  const initializeApp = async () => {
    try {
      // Check for stored auth token
      const token = Platform.OS === 'web' 
        ? localStorage.getItem('authToken')
        : await SecureStore.getItemAsync('authToken');
      const userData = await AsyncStorage.getItem('userData');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        dispatch({
          type: 'SET_AUTH',
          payload: { isAuthenticated: true, user, loading: false },
        });
      } else {
        dispatch({
          type: 'SET_AUTH',
          payload: { isAuthenticated: false, user: null, loading: false },
        });
      }

      // Load consumers and settings
      const storedConsumers = await AsyncStorage.getItem('consumers');
      const storedSettings = await AsyncStorage.getItem('settings');

      if (storedConsumers) {
        dispatch({ type: 'SET_CONSUMERS', payload: JSON.parse(storedConsumers) });
      } else {
        dispatch({ type: 'SET_CONSUMERS', payload: mockConsumers });
        await AsyncStorage.setItem('consumers', JSON.stringify(mockConsumers));
      }

      if (storedSettings) {
        dispatch({ type: 'SET_SETTINGS', payload: JSON.parse(storedSettings) });
      }
    } catch (error) {
      console.error('Error initializing app:', error);
      dispatch({
        type: 'SET_AUTH',
        payload: { isAuthenticated: false, user: null, loading: false },
      });
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Mock authentication - replace with real API call
      if (email === 'admin@water.com' && password === 'password') {
        const user: User = {
          id: '1',
          email,
          name: 'Water Admin',
          role: 'admin',
        };

        if (Platform.OS === 'web') {
          localStorage.setItem('authToken', 'mock-token-123');
        } else {
          await SecureStore.setItemAsync('authToken', 'mock-token-123');
        }
        await AsyncStorage.setItem('userData', JSON.stringify(user));

        dispatch({
          type: 'SET_AUTH',
          payload: { isAuthenticated: true, user, loading: false },
        });

        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem('authToken');
      } else {
        await SecureStore.deleteItemAsync('authToken');
      }
      await AsyncStorage.removeItem('userData');
      dispatch({ type: 'LOGOUT' });
      
      // Force navigation to login screen
      if (Platform.OS === 'web') {
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Even if there's an error, still logout locally
      dispatch({ type: 'LOGOUT' });
    }
  };

  const updateConsumerReading = async (consumerId: string, reading: number) => {
    const consumer = state.consumers.find(c => c.id === consumerId);
    if (!consumer) return;

    const updatedConsumer: Consumer = {
      ...consumer,
      currentReading: reading,
      readingDate: new Date().toISOString().split('T')[0],
      isRead: true,
    };

    dispatch({ type: 'UPDATE_CONSUMER', payload: updatedConsumer });

    // Update local storage
    const updatedConsumers = state.consumers.map(c =>
      c.id === consumerId ? updatedConsumer : c
    );
    await AsyncStorage.setItem('consumers', JSON.stringify(updatedConsumers));
  };

  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    const updatedSettings = { ...state.settings, ...newSettings };
    dispatch({ type: 'SET_SETTINGS', payload: updatedSettings });
    await AsyncStorage.setItem('settings', JSON.stringify(updatedSettings));
  };

  const syncData = async () => {
    // Mock sync - replace with real API calls
    console.log('Syncing data with server...');
    // Here you would send pending readings to server and fetch updates
  };

  const contextValue: AppContextType = {
    auth: state.auth,
    consumers: state.consumers,
    settings: state.settings,
    login,
    logout,
    updateConsumerReading,
    updateSettings,
    syncData,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};