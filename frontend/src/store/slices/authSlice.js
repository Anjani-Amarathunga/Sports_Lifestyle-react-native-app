import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// IMPORTANT: Replace with your computer's local IP address
// To find it:
// - Windows: Open Command Prompt, type 'ipconfig', look for IPv4 Address
// - Mac: System Preferences > Network > Your connection > IP Address
// - Linux: Open Terminal, type 'hostname -I'
// Then replace 'localhost' below with that IP (e.g., 'http://192.168.1.100:3000')

const API_URL = 'http://192.168.156.40:3000/api/auth'; // Change 'localhost' to your IP!

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      console.log('🔍 Attempting login to:', `${API_URL}/login`);
      console.log('🔍 Username:', username);
      
      const response = await axios.post(`${API_URL}/login`, {
        username,
        password,
      }, {
        timeout: 10000, // 10 second timeout
      });

      console.log('✅ Login response:', response.data);

      if (response.data.success) {
        const { token, refreshToken, ...userData } = response.data.data;

        // Save to AsyncStorage
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('user', JSON.stringify(userData));

        console.log('✅ User logged in successfully:', userData.username);

        return { token, user: userData };
      } else {
        return rejectWithValue(response.data.message || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Login error:', error.response?.data || error.message);
      
      let errorMessage = 'Login failed';
      
      if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Check if backend server is running.';
      } else if (error.message === 'Network Error') {
        errorMessage = 'Cannot connect to server. Check your backend URL and network connection.';
      } else {
        errorMessage = error.response?.data?.message || 'Invalid credentials';
      }
      
      return rejectWithValue(errorMessage);
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      console.log('🔍 Attempting registration to:', `${API_URL}/register`);
      console.log('🔍 User data:', { ...userData, password: '***' }); // Don't log password
      
      const response = await axios.post(`${API_URL}/register`, {
        username: userData.username,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        password: userData.password,
      }, {
        timeout: 10000,
      });

      console.log('✅ Registration response:', response.data);

      if (response.data.success) {
        const { token, refreshToken, ...newUserData } = response.data.data;

        // Save to AsyncStorage
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('user', JSON.stringify(newUserData));

        console.log('✅ User registered successfully:', newUserData.username);

        return { 
          token, 
          user: newUserData,
          message: 'Registration successful!' 
        };
      } else {
        return rejectWithValue(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('❌ Registration error:', error.response?.data || error.message);
      
      let errorMessage = 'Registration failed';
      
      if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Check if backend server is running.';
      } else if (error.message === 'Network Error') {
        errorMessage = 'Cannot connect to server. Check your backend URL and network connection.';
      } else {
        errorMessage = error.response?.data?.message || 'Registration failed';
      }
      
      return rejectWithValue(errorMessage);
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  console.log('👋 Logging out...');
  await AsyncStorage.removeItem('token');
  await AsyncStorage.removeItem('user');
  console.log('✅ Logout successful');
  return null;
});

export const checkAuthStatus = createAsyncThunk(
  'auth/checkStatus',
  async (_, { rejectWithValue }) => {
    try {
      console.log('🔍 Checking auth status...');
      const token = await AsyncStorage.getItem('token');
      const userData = await AsyncStorage.getItem('user');

      if (token && userData) {
        console.log('✅ User is authenticated');
        return { token, user: JSON.parse(userData) };
      }
      console.log('ℹ️ No auth data found');
      return rejectWithValue('No auth data found');
    } catch (error) {
      console.error('❌ Check auth error:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  isCheckingAuth: true,
  error: null,
  loginError: null,
  registerError: null,
};

// Auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.loginError = null;
      state.registerError = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.loginError = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.loginError = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.loginError = action.payload;
      })
      
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.registerError = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.registerError = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.registerError = action.payload;
      })
      
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      
      // Check Auth Status
      .addCase(checkAuthStatus.pending, (state) => {
        state.isCheckingAuth = true;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.isCheckingAuth = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(checkAuthStatus.rejected, (state) => {
        state.isCheckingAuth = false;
        state.isAuthenticated = false;
      });
  },
});

// Actions
export const { clearError, setUser } = authSlice.actions;

// Selectors
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsLoading = (state) => state.auth.isLoading;
export const selectIsCheckingAuth = (state) => state.auth.isCheckingAuth;
export const selectError = (state) => state.auth.error;
export const selectLoginError = (state) => state.auth.loginError;
export const selectRegisterError = (state) => state.auth.registerError;
export const selectUserFullName = (state) => {
  const user = state.auth.user;
  if (!user) return '';
  return `${user.firstName || ''} ${user.lastName || ''}`.trim();
};
export const selectUsername = (state) => state.auth.user?.username || '';

export default authSlice.reducer;