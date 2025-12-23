// Core Types for Money Management Dashboard

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface Person {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  totalIn: number;
  totalOut: number;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  personId: string;
  personName: string;
  amount: number;
  type: 'IN' | 'OUT';
  date: string;
  time: string;
  note?: string;
  receiptImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalReceived: number;
  totalTransferred: number;
  netBalance: number;
  totalPersons: number;
  totalTransactions: number;
}

export interface ChartData {
  month: string;
  inflow: number;
  outflow: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}
