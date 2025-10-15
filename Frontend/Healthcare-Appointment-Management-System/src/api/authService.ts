
import axiosInstance from '../utils/axios';
import type { AuthResponse, LoginPayload, RegisterPatientPayload } from './types';

const registerPatient = async (payload: RegisterPatientPayload): Promise<AuthResponse> => {
  try {
    const response = await axiosInstance.post('/api/auth/register-patient', payload, {
      withCredentials: true
    });
    console.log("registerPatient response:", response);
    return response.data;
  } catch (error: any) {
    console.error("registerPatient error:", error);
    return Promise.reject(error.response?.data || { message: 'Registration failed' });
  }
};

const registerDoctor = async (payload: RegisterPatientPayload): Promise<AuthResponse> => {
  try {
    const response = await axiosInstance.post('/api/auth/public/register-doctor', payload, {
      withCredentials: true
    });
    console.log("registerDoctor response:", response);
    return response.data;
  } catch (error: any) {
    console.error("registerDoctor error:", error);
    return Promise.reject(error.response?.data || { message: 'Registration failed' });
  }
};

const login = async (credentials: LoginPayload): Promise<AuthResponse> => {
  try {
    const response = await axiosInstance.post('/api/auth/public/login', credentials, {
      withCredentials: true // CRITICAL for receiving cookies
    });
    console.log("auth api login - Full response:", response);
    console.log("auth api login - Response data:", response.data);
    
    // Store token in localStorage for manual header attachment
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      console.log("Token stored in localStorage");
    }
    
    // if (response.data.user) {
    //   localStorage.setItem('user', JSON.stringify(response.data.user));
    //   console.log("User data stored in localStorage");
    // }
    
    return response.data;
  } catch (error: any) {
    console.error("Login error:", error);
    return Promise.reject(error.response?.data || { message: 'Login failed' });
  }
};

const logout = async (): Promise<{message: string, status: boolean}> => {
  try {
    const response = await axiosInstance.post('/api/auth/logout', {}, {
      withCredentials: true
    });
    
    // Remove user from localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    console.log("User data cleared from localStorage");
    
    return response.data.data;
  } catch (error: any) {
    console.error("Logout error:", error);
    // Still clear localStorage even if API call fails
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return Promise.reject(error.response?.data || { message: 'Logout failed' });
  }
};

const refreshToken = async (): Promise<{token: string, user: any}> => {
  try {
    console.log("authService - refreshToken called");
    
    // Get current token for the Authorization header
    const currentToken = localStorage.getItem('token');
    console.log("Current token exists:", !!currentToken);
    
    const response = await axiosInstance.post('/api/auth/refresh', {}, {
      withCredentials: true,
      headers: {
        'Authorization': `Bearer ${currentToken}`
      }
    });
    
    console.log("Refresh token response:", response);
    
    // Update stored token with new one
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      console.log("New token stored in localStorage");
    }
    
    return response.data;
  } catch (error: any) {
    console.error("authService - refreshToken error:", error);
    
    // Clear auth data on refresh failure
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    
    return Promise.reject(error.response?.data || { message: 'Token refresh failed' });
  }
};


export { 
  registerPatient, 
  registerDoctor, 
  login, 
  logout, 
  refreshToken,
};