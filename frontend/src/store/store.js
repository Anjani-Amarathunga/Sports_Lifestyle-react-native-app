// src/store/store.js
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import sportsReducer from './slices/sportsSlice';
import favoritesReducer from './slices/favoritesSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    sports: sportsReducer,
    favorites: favoritesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'auth/login/fulfilled',
          'auth/register/fulfilled',
          'auth/checkAuthStatus/fulfilled',
          'favorites/load/fulfilled',
          'favorites/save/fulfilled',
        ],
        ignoredActionPaths: ['payload.timestamp', 'meta.arg'],
        ignoredPaths: ['auth.lastLoginTime'],
      },
    }),
});

export default store;