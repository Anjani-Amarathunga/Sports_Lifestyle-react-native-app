// src/services/authService.js
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Authentication Service
 * Handles all authentication-related operations with AsyncStorage
 */

const STORAGE_KEYS = {
  TOKEN: '@sportify_token',
  USER: '@sportify_user',
  REFRESH_TOKEN: '@sportify_refresh_token',
};

/**
 * Save authentication data to storage
 */
const saveAuthData = async (token, user, refreshToken) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    if (refreshToken) {
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    }
    console.log('✅ Auth data saved to storage');
    return true;
  } catch (error) {
    console.error('❌ Error saving auth data:', error);
    return false;
  }
};

/**
 * Get stored authentication token
 */
const getToken = async () => {
  try {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    return token;
  } catch (error) {
    console.error('❌ Error getting token:', error);
    return null;
  }
};

/**
 * Get stored user data
 */
const getStoredUser = async () => {
  try {
    const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    if (userJson) {
      return JSON.parse(userJson);
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting user:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 */
const isAuthenticated = async () => {
  try {
    const token = await getToken();
    const user = await getStoredUser();
    return !!(token && user);
  } catch (error) {
    console.error('❌ Error checking auth status:', error);
    return false;
  }
};

/**
 * Clear all authentication data (logout)
 */
const clearAuthData = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
    await AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    console.log('✅ Auth data cleared');
    return true;
  } catch (error) {
    console.error('❌ Error clearing auth data:', error);
    return false;
  }
};

/**
 * Login function (stores user data locally - no API call)
 * Since we're using Redux with DummyJSON API for demo
 */
const login = async (username, password) => {
  try {
    // This is just for storing the credentials
    // Actual API call is handled by Redux
    console.log('📝 Login service called for:', username);
    return {
      success: true,
      data: { username },
    };
  } catch (error) {
    console.error('❌ Login service error:', error);
    return {
      success: false,
      error: error.message || 'Login failed',
    };
  }
};

/**
 * Register function (no real API call - demo only)
 */
const register = async (userData) => {
  try {
    console.log('📝 Register service called for:', userData.username);
    return {
      success: true,
      message: 'Registration successful',
    };
  } catch (error) {
    console.error('❌ Register service error:', error);
    return {
      success: false,
      error: error.message || 'Registration failed',
    };
  }
};

/**
 * Logout function
 */
const logout = async () => {
  try {
    await clearAuthData();
    return {
      success: true,
      message: 'Logout successful',
    };
  } catch (error) {
    console.error('❌ Logout error:', error);
    return {
      success: false,
      error: error.message || 'Logout failed',
    };
  }
};

export default {
  login,
  register,
  logout,
  saveAuthData,
  getToken,
  getStoredUser,
  isAuthenticated,
  clearAuthData,
};