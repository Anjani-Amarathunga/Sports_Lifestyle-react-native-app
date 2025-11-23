import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Secure Storage Utility
 * Best practices for storing authentication data
 */

// Storage keys - centralized for easy management
const STORAGE_KEYS = {
  AUTH_TOKEN: '@sportify_auth_token',
  USER_DATA: '@sportify_user_data',
  REFRESH_TOKEN: '@sportify_refresh_token',
  FAVORITES: '@sportify_favorites',
  THEME: '@sportify_theme',
};

/**
 * Generic save function with error handling
 */
export const saveData = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
    console.log(`✅ Data saved successfully: ${key}`);
    return true;
  } catch (error) {
    console.error(`❌ Error saving data for key ${key}:`, error);
    return false;
  }
};

/**
 * Generic get function with error handling
 */
export const getData = async (key) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    if (jsonValue !== null) {
      console.log(`✅ Data retrieved successfully: ${key}`);
      return JSON.parse(jsonValue);
    }
    return null;
  } catch (error) {
    console.error(`❌ Error getting data for key ${key}:`, error);
    return null;
  }
};

/**
 * Generic remove function with error handling
 */
export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    console.log(`✅ Data removed successfully: ${key}`);
    return true;
  } catch (error) {
    console.error(`❌ Error removing data for key ${key}:`, error);
    return false;
  }
};

/**
 * Clear all stored data (use with caution!)
 */
export const clearAllData = async () => {
  try {
    await AsyncStorage.clear();
    console.log('✅ All data cleared successfully');
    return true;
  } catch (error) {
    console.error('❌ Error clearing all data:', error);
    return false;
  }
};

// ========== AUTHENTICATION-SPECIFIC FUNCTIONS ==========

export const saveAuthToken = async (token) => {
  return await saveData(STORAGE_KEYS.AUTH_TOKEN, token);
};

export const getAuthToken = async () => {
  return await getData(STORAGE_KEYS.AUTH_TOKEN);
};

export const removeAuthToken = async () => {
  return await removeData(STORAGE_KEYS.AUTH_TOKEN);
};

export const saveUserData = async (userData) => {
  const { password, ...safeUserData } = userData;
  return await saveData(STORAGE_KEYS.USER_DATA, safeUserData);
};

export const getUserData = async () => {
  return await getData(STORAGE_KEYS.USER_DATA);
};

export const removeUserData = async () => {
  return await removeData(STORAGE_KEYS.USER_DATA);
};

export const saveRefreshToken = async (refreshToken) => {
  return await saveData(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
};

export const getRefreshToken = async () => {
  return await getData(STORAGE_KEYS.REFRESH_TOKEN);
};

export const removeRefreshToken = async () => {
  return await removeData(STORAGE_KEYS.REFRESH_TOKEN);
};

export const logout = async () => {
  try {
    await Promise.all([
      removeAuthToken(),
      removeUserData(),
      removeRefreshToken(),
    ]);
    console.log('✅ Complete logout successful');
    return true;
  } catch (error) {
    console.error('❌ Error during logout:', error);
    return false;
  }
};

// ========== FAVORITES FUNCTIONS ==========

export const saveFavorites = async (favorites) => {
  return await saveData(STORAGE_KEYS.FAVORITES, favorites);
};

export const getFavorites = async () => {
  return await getData(STORAGE_KEYS.FAVORITES);
};

// ========== THEME FUNCTIONS ==========

export const saveTheme = async (theme) => {
  return await saveData(STORAGE_KEYS.THEME, theme);
};

export const getTheme = async () => {
  return await getData(STORAGE_KEYS.THEME);
};

export { STORAGE_KEYS };