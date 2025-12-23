import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { ApiResponse } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // If data is FormData, let axios set Content-Type automatically with boundary
    // Don't override Content-Type for FormData
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    // Don't modify successful responses, just pass them through
    return response;
  },
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Generic API methods
export const apiService = {
  get: async <T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    try {
      const response = await api.get<any>(url, config);
      // Backend returns: { success: true, data: {...} }
      // We want to return the data part directly
      if (response.data && typeof response.data === 'object') {
        if (response.data.success !== undefined) {
          // Backend response structure
          return { success: response.data.success, data: response.data.data || response.data };
        }
        return { success: true, data: response.data };
      }
      return { success: true, data: response.data };
    } catch (error) {
      const axiosError = error as AxiosError<{ error?: string; message?: string; success?: boolean }>;
      const errorMessage = axiosError.response?.data?.error || axiosError.response?.data?.message || 'Request failed';
      console.error('API GET Error:', errorMessage, axiosError.response?.data);
      return { 
        success: false, 
        error: errorMessage
      };
    }
  },

  post: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    try {
      const axiosResponse = await api.post<any>(url, data, config);
      
      // Extract the backend response from axios response
      const backendResponse = axiosResponse.data;
      
      // Backend returns: { success: true, data: {...} }
      if (backendResponse && typeof backendResponse === 'object') {
        if (backendResponse.success !== undefined) {
          // Backend has success field, extract data
          const apiResponse: ApiResponse<T> = {
            success: backendResponse.success,
            data: backendResponse.data,
            error: backendResponse.error,
          };
          return apiResponse;
        }
        // No success field, assume success and return as-is
        return { success: true, data: backendResponse as T };
      }
      
      // Fallback
      return { success: true, data: backendResponse as T };
    } catch (error) {
      const axiosError = error as AxiosError<{ error?: string; message?: string; success?: boolean }>;
      const errorMessage = axiosError.response?.data?.error || axiosError.response?.data?.message || 'Request failed';
      return { 
        success: false, 
        error: errorMessage
      };
    }
  },

  put: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    try {
      const response = await api.put<T>(url, data, config);
      return { success: true, data: response.data };
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      return { 
        success: false, 
        error: axiosError.response?.data?.message || 'Request failed' 
      };
    }
  },

  delete: async <T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
    try {
      const response = await api.delete<T>(url, config);
      return { success: true, data: response.data };
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      return { 
        success: false, 
        error: axiosError.response?.data?.message || 'Request failed' 
      };
    }
  },

  upload: async <T>(url: string, formData: FormData): Promise<ApiResponse<T>> => {
    try {
      const response = await api.post<T>(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return { success: true, data: response.data };
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      return { 
        success: false, 
        error: axiosError.response?.data?.message || 'Upload failed' 
      };
    }
  },
};

export default api;
