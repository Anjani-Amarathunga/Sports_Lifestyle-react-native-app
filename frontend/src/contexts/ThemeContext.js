// src/contexts/ThemeContext.js
import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "react-native";

const ThemeContext = createContext();

const THEME_STORAGE_KEY = "@sportify_theme";

// Light theme colors
export const lightTheme = {
  // Primary Colors
  primary: "#A262A2",
  primaryLight: "#B582B5",
  primaryDark: "#834E83",

  // Background Colors
  background: "#F5F6FA",
  surface: "#FFFFFF",
  card: "#FFFFFF",
  white: "#FFFFFF",

  // Text Colors
  text: "#2D3436",
  textSecondary: "#636E72",
  textLight: "#B2BEC3",

  // Status Colors
  success: "#00B894",
  error: "#FF6B6B",
  warning: "#FDCB6E",
  info: "#74B9FF",

  // Border & Divider
  border: "#DFE6E9",
  divider: "#E1E8ED",

  // Overlay
  overlay: "rgba(0, 0, 0, 0.5)",

  // Status bar
  statusBarStyle: "dark-content",
  statusBarColor: "#F5F6FA",
};

// Dark theme colors
export const darkTheme = {
  // Primary Colors
  primary: "#B582B5",
  primaryLight: "#CFAFD1",
  primaryDark: "#834E83",

  // Background Colors
  background: "#121212",
  surface: "#1E1E1E",
  card: "#2C2C2C",
  white: "#FFFFFF",

  // Text Colors
  text: "#FFFFFF",
  textSecondary: "#B0B0B0",
  textLight: "#757575",

  // Status Colors
  success: "#00B894",
  error: "#FF6B6B",
  warning: "#FDCB6E",
  info: "#74B9FF",

  // Border & Divider
  border: "#3A3A3A",
  divider: "#2C2C2C",

  // Overlay
  overlay: "rgba(0, 0, 0, 0.7)",

  // Status bar
  statusBarStyle: "light-content",
  statusBarColor: "#121212",
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load theme preference on mount
  useEffect(() => {
    loadThemePreference();
  }, []);

  // Update status bar when theme changes
  useEffect(() => {
    const theme = isDarkMode ? darkTheme : lightTheme;
    StatusBar.setBarStyle(theme.statusBarStyle);
    StatusBar.setBackgroundColor(theme.statusBarColor);
  }, [isDarkMode]);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme !== null) {
        const isDark = savedTheme === "dark";
        setIsDarkMode(isDark);
        console.log("🎨 Loaded theme preference:", savedTheme);
      }
    } catch (error) {
      console.error("Error loading theme:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTheme = async () => {
    try {
      const newTheme = !isDarkMode;
      setIsDarkMode(newTheme);
      await AsyncStorage.setItem(
        THEME_STORAGE_KEY,
        newTheme ? "dark" : "light"
      );
      console.log("🎨 Theme changed to:", newTheme ? "dark" : "light");
    } catch (error) {
      console.error("Error saving theme:", error);
    }
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  const value = {
    isDarkMode,
    toggleTheme,
    theme,
    isLoading,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

// Custom hook to use theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};

export default ThemeContext;
