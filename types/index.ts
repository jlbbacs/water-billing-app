export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface Consumer {
  id: string;
  name: string;
  address: string;
  meterNumber: string;
  lastReading: number;
  currentReading?: number;
  readingDate?: string;
  isRead: boolean;
  billingHistory: BillingRecord[];
}

export interface BillingRecord {
  id: string;
  consumerId: string;
  previousReading: number;
  currentReading: number;
  usage: number;
  amount: number;
  date: string;
  isPaid: boolean;
}

export interface AppSettings {
  ratePerCubicMeter: number;
  printerConnected: boolean;
  printerAddress?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}

export interface AppContextType {
  auth: AuthState;
  consumers: Consumer[];
  settings: AppSettings;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateConsumerReading: (consumerId: string, reading: number) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  syncData: () => Promise<void>;
}