// src/store/slices/sportsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import sportsService from '../../services/sportsService';

// Async thunks
export const fetchTeamsByLeague = createAsyncThunk(
  'sports/fetchTeamsByLeague',
  async (leagueName, { rejectWithValue }) => {
    try {
      console.log('🏆 Fetching teams for league:', leagueName);
      const teams = await sportsService.getTeamsByLeague(leagueName);
      
      if (!teams || teams.length === 0) {
        console.warn('⚠️ No teams returned from API');
        return [];
      }

      const transformedTeams = teams.map(sportsService.transformTeamToCard).filter(Boolean);
      console.log('✅ Fetched teams:', transformedTeams.length);
      console.log('📊 First team:', transformedTeams[0]?.title);
      
      return transformedTeams;
    } catch (error) {
      console.error('❌ Error fetching teams:', error);
      return rejectWithValue(error.message);
    }
  }
);

export const searchTeams = createAsyncThunk(
  'sports/searchTeams',
  async (query, { rejectWithValue }) => {
    try {
      console.log('🔍 Searching teams:', query);
      const teams = await sportsService.searchTeams(query);
      const transformedTeams = teams.map(sportsService.transformTeamToCard).filter(Boolean);
      console.log('✅ Search results:', transformedTeams.length);
      return transformedTeams;
    } catch (error) {
      console.error('❌ Search error:', error);
      return rejectWithValue(error.message);
    }
  }
);

export const fetchTeamDetails = createAsyncThunk(
  'sports/fetchTeamDetails',
  async (teamId, { rejectWithValue }) => {
    try {
      console.log('📋 Fetching team details:', teamId);
      const team = await sportsService.getTeamDetails(teamId);
      if (!team) throw new Error('Team not found');
      const transformed = sportsService.transformTeamToCard(team);
      console.log('✅ Team details fetched');
      return transformed;
    } catch (error) {
      console.error('❌ Error fetching details:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  teams: [],
  selectedTeam: null,
  isLoading: false,
  isSearching: false,
  error: null,
  searchQuery: '',
  currentLeague: 'English Premier League',
};

// Sports slice
const sportsSlice = createSlice({
  name: 'sports',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setCurrentLeague: (state, action) => {
      state.currentLeague = action.payload;
      console.log('🔄 League changed to:', action.payload);
    },
    clearSelectedTeam: (state) => {
      state.selectedTeam = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch teams by league
      .addCase(fetchTeamsByLeague.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        console.log('⏳ Loading teams...');
      })
      .addCase(fetchTeamsByLeague.fulfilled, (state, action) => {
        console.log('✨ fetchTeamsByLeague.fulfilled called');
        console.log('📦 Payload received:', action.payload.length, 'teams');
        
        state.isLoading = false;
        state.teams = action.payload;
        
        console.log('💾 Saved to Redux state:', state.teams.length, 'teams');
        if (state.teams.length > 0) {
          console.log('📋 Redux state teams:', state.teams.slice(0, 3).map(t => t.title));
        }
      })
      .addCase(fetchTeamsByLeague.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.teams = [];
        console.error('❌ Failed to load teams:', action.payload);
      })
      
      // Search teams
      .addCase(searchTeams.pending, (state) => {
        state.isSearching = true;
        state.error = null;
      })
      .addCase(searchTeams.fulfilled, (state, action) => {
        state.isSearching = false;
        state.teams = action.payload;
        console.log('🔍 Search results saved:', state.teams.length);
      })
      .addCase(searchTeams.rejected, (state, action) => {
        state.isSearching = false;
        state.error = action.payload;
        state.teams = [];
      })
      
      // Fetch team details
      .addCase(fetchTeamDetails.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTeamDetails.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedTeam = action.payload;
      })
      .addCase(fetchTeamDetails.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

// Actions
export const { clearError, setSearchQuery, setCurrentLeague, clearSelectedTeam } = sportsSlice.actions;

// Selectors
export const selectTeams = (state) => state.sports?.teams || [];
export const selectSelectedTeam = (state) => state.sports?.selectedTeam;
export const selectIsLoading = (state) => state.sports?.isLoading || false;
export const selectIsSearching = (state) => state.sports?.isSearching || false;
export const selectError = (state) => state.sports?.error;
export const selectSearchQuery = (state) => state.sports?.searchQuery || '';
export const selectCurrentLeague = (state) => state.sports?.currentLeague || 'English Premier League';

export default sportsSlice.reducer;