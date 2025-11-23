import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_URL = 'https://dummyjson.com/auth';

/**
 * Authentication Hook
 * Manages user authentication state and operations
 */
const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState(null);
  const [registerError, setRegisterError] = useState(null);

  // Check if user is already logged in on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  /**
   * Check if user is authenticated
   */
  const checkAuthStatus = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const token = await AsyncStorage.getItem('token');
      
      if (userData && token) {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    }
  };

  /**
   * Handle user login
   */
  const handleLogin = async (username, password) => {
    setIsLoading(true);
    setLoginError(null);

    try {
      // Call DummyJSON auth API
      const response = await axios.post(`${API_URL}/login`, {
        username,
        password,
        expiresInMins: 30,
      });

      const { token, ...userData } = response.data;

      // Save to AsyncStorage
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(userData));

      // Update state
      setUser(userData);
      setIsAuthenticated(true);
      setIsLoading(false);

      return { success: true, user: userData };
    } catch (error) {
      setIsLoading(false);
      const errorMessage = error.response?.data?.message || 'Login failed';
      setLoginError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Handle user registration
   * Note: DummyJSON doesn't support real registration, so we simulate it
   */
  const handleRegister = async (userData) => {
    setIsLoading(true);
    setRegisterError(null);

    try {
      // Simulate registration (DummyJSON doesn't have real registration)
      // In production, you would call your real API here
      
      // For demo purposes, we'll just show success
      // User should login with test credentials: emilys / emilyspass
      
      setIsLoading(false);
      return { 
        success: true, 
        message: 'Registration successful! Please login with test credentials.' 
      };
    } catch (error) {
      setIsLoading(false);
      const errorMessage = error.response?.data?.message || 'Registration failed';
      setRegisterError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Handle user logout
   */
  const handleLogout = async () => {
    try {
      // Clear AsyncStorage
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');

      // Reset state
      setUser(null);
      setIsAuthenticated(false);
      setLoginError(null);
      setRegisterError(null);

      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: error.message };
    }
  };

  /**
   * Clear authentication errors
   */
  const clearAuthError = () => {
    setLoginError(null);
    setRegisterError(null);
  };

  /**
   * Update user profile
   */
  const updateProfile = async (updatedData) => {
    try {
      const updatedUser = { ...user, ...updatedData };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true, user: updatedUser };
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: error.message };
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    loginError,
    registerError,
    handleLogin,
    handleRegister,
    handleLogout,
    clearAuthError,
    updateProfile,
    checkAuthStatus,
  };
};

export default useAuth;