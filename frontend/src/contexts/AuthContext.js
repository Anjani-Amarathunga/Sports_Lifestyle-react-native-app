// src/contexts/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loginError, setLoginError] = useState(null);
  const [registerError, setRegisterError] = useState(null);

  // Check if user is already logged in on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    console.log('🔍 Checking authentication status...');
    setIsLoading(true);
    
    try {
      const isAuth = await authService.isAuthenticated();
      
      if (isAuth) {
        const storedUser = await authService.getStoredUser();
        if (storedUser) {
          setUser(storedUser);
          console.log('✅ User authenticated:', storedUser.username);
        } else {
          console.log('ℹ️ No user data found');
        }
      } else {
        console.log('ℹ️ No authenticated user found');
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (username, password) => {
    console.log('🔐 Attempting login...');
    setIsLoading(true);
    setLoginError(null);

    try {
      const result = await authService.login(username, password);
      
      if (result.success) {
        setUser(result.data);
        console.log('✅ Login successful:', result.data.username);
        return { success: true };
      } else {
        setLoginError(result.error);
        console.error('❌ Login failed:', result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMsg = 'An unexpected error occurred';
      setLoginError(errorMsg);
      console.error('❌ Login error:', error);
      return { success: false, error: errorMsg };
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (userData) => {
    console.log('📝 Attempting registration...');
    setIsLoading(true);
    setRegisterError(null);

    try {
      const result = await authService.register(userData);
      
      if (result.success) {
        console.log('✅ Registration successful');
        return { success: true };
      } else {
        setRegisterError(result.error);
        console.error('❌ Registration failed:', result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMsg = 'An unexpected error occurred';
      setRegisterError(errorMsg);
      console.error('❌ Registration error:', error);
      return { success: false, error: errorMsg };
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    console.log('👋 Logging out...');
    setIsLoading(true);
    
    try {
      await authService.logout();
      setUser(null);
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('❌ Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAuthError = () => {
    setLoginError(null);
    setRegisterError(null);
  };

  const value = {
    user,
    isLoading,
    loginError,
    registerError,
    handleLogin,
    handleRegister,
    handleLogout,
    clearAuthError,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};