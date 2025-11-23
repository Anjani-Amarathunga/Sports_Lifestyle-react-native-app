// src/services/sportsService.js
import axios from 'axios';

const SPORTS_API_BASE = 'https://www.thesportsdb.com/api/v1/json/3';

/**
 * Sports API Service
 * Integrates with TheSportsDB API for sports data
 */

/**
 * Get all teams from a specific league
 */
export const getTeamsByLeague = async (leagueName) => {
  try {
    console.log('🔍 Fetching teams for:', leagueName);
    const response = await axios.get(`${SPORTS_API_BASE}/search_all_teams.php`, {
      params: { l: leagueName }
    });
    
    const teams = response.data.teams || [];
    console.log('📦 Raw API response:', teams.length, 'teams');
    
    return teams;
  } catch (error) {
    console.error('❌ Error fetching teams:', error.message);
    throw error;
  }
};

/**
 * Search for teams by name
 */
export const searchTeams = async (query) => {
  try {
    console.log('🔍 Searching teams:', query);
    const response = await axios.get(`${SPORTS_API_BASE}/searchteams.php`, {
      params: { t: query }
    });
    return response.data.teams || [];
  } catch (error) {
    console.error('❌ Error searching teams:', error);
    throw error;
  }
};

/**
 * Get team details by ID
 */
export const getTeamDetails = async (teamId) => {
  try {
    console.log('📋 Fetching team details:', teamId);
    const response = await axios.get(`${SPORTS_API_BASE}/lookupteam.php`, {
      params: { id: teamId }
    });
    return response.data.teams ? response.data.teams[0] : null;
  } catch (error) {
    console.error('❌ Error fetching team details:', error);
    throw error;
  }
};

/**
 * Transform team data to app format
 */
export const transformTeamToCard = (team) => {
  if (!team) {
    console.warn('⚠️ Null team passed to transform');
    return null;
  }

  const transformed = {
    id: team.idTeam,
    title: team.strTeam,
    description: team.strLeague || 'Professional Team',
    image: team.strTeamBadge || team.strTeamLogo,
    sport: team.strSport,
    league: team.strLeague,
    stadium: team.strStadium,
    location: team.strStadiumLocation || team.strCountry || 'Unknown',
    founded: team.intFormedYear,
    website: team.strWebsite,
    facebook: team.strFacebook,
    twitter: team.strTwitter,
    instagram: team.strInstagram,
    description_full: team.strDescriptionEN,
    teamData: team // Keep full data for details
  };

  console.log('🔄 Transformed team:', transformed.title);
  return transformed;
};

/**
 * Get popular leagues
 */
export const getPopularLeagues = () => {
  return [
    'English Premier League',
    'Spanish La Liga',
    'Italian Serie A',
    'German Bundesliga',
    'French Ligue 1',
    'NBA',
    'NFL',
    'MLB'
  ];
};

export default {
  searchTeams,
  getTeamsByLeague,
  getTeamDetails,
  getPopularLeagues,
  transformTeamToCard
};