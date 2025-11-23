// src/store/slices/favoritesSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_STORAGE_KEY = '@sportify_favorites';

// Async thunks
export const loadFavorites = createAsyncThunk(
  'favorites/load',
  async (_, { rejectWithValue }) => {
    try {
      console.log('📥 Loading favorites from storage...');
      const favoritesJson = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
      
      if (favoritesJson) {
        const favorites = JSON.parse(favoritesJson);
        console.log('✅ Loaded favorites:', favorites.length);
        return favorites;
      }
      
      console.log('ℹ️ No favorites found');
      return [];
    } catch (error) {
      console.error('❌ Error loading favorites:', error);
      return rejectWithValue(error.message);
    }
  }
);

export const saveFavorites = createAsyncThunk(
  'favorites/save',
  async (favorites, { rejectWithValue }) => {
    try {
      console.log('💾 Saving favorites to storage...');
      await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
      console.log('✅ Favorites saved:', favorites.length);
      return favorites;
    } catch (error) {
      console.error('❌ Error saving favorites:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  items: [],
  isLoading: false,
  error: null,
};

// Favorites slice
const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addFavorite: (state, action) => {
      const item = action.payload;
      const exists = state.items.some(fav => fav.id === item.id);
      
      if (!exists) {
        state.items.push(item);
        console.log('⭐ Added to favorites:', item.title);
      }
    },
    
    removeFavorite: (state, action) => {
      const itemId = action.payload;
      state.items = state.items.filter(item => item.id !== itemId);
      console.log('💔 Removed from favorites:', itemId);
    },
    
    toggleFavorite: (state, action) => {
      const item = action.payload;
      const index = state.items.findIndex(fav => fav.id === item.id);
      
      if (index >= 0) {
        state.items.splice(index, 1);
        console.log('💔 Removed from favorites:', item.title);
      } else {
        state.items.push(item);
        console.log('⭐ Added to favorites:', item.title);
      }
    },
    
    clearFavorites: (state) => {
      state.items = [];
      console.log('🗑️ Cleared all favorites');
    },
  },
  extraReducers: (builder) => {
    builder
      // Load favorites
      .addCase(loadFavorites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadFavorites.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(loadFavorites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Save favorites
      .addCase(saveFavorites.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(saveFavorites.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

// Actions
export const { addFavorite, removeFavorite, toggleFavorite, clearFavorites } = favoritesSlice.actions;

// Selectors
export const selectFavorites = (state) => state.favorites.items;
export const selectIsFavorite = (itemId) => (state) => 
  state.favorites.items.some(item => item.id === itemId);
export const selectFavoritesCount = (state) => state.favorites.items.length;
export const selectFavoritesLoading = (state) => state.favorites.isLoading;

export default favoritesSlice.reducer;