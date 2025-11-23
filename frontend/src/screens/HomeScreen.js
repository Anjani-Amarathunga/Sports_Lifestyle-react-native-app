import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Image,
  ActivityIndicator,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { selectUser } from "../store/slices/authSlice";
import {
  fetchTeamsByLeague,
  searchTeams,
  setCurrentLeague,
  setSearchQuery,
} from "../store/slices/sportsSlice";
import {
  loadFavorites,
  saveFavorites,
  toggleFavorite,
} from "../store/slices/favoritesSlice";
import { useTheme } from "../contexts/ThemeContext";
import { COLORS } from "../constants/colors";

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { theme } = useTheme();

  // Safe selectors with fallbacks
  const teams = useSelector((state) => state.sports?.teams || []);
  const favorites = useSelector((state) => state.favorites?.items || []);
  const isLoading = useSelector((state) => state.sports?.isLoading || false);
  const currentLeague = useSelector(
    (state) => state.sports?.currentLeague || "English Premier League"
  );
  const searchQuery = useSelector((state) => state.sports?.searchQuery || "");

  const [refreshing, setRefreshing] = useState(false);
  const [localSearch, setLocalSearch] = useState("");

  const popularLeagues = [
    "English Premier League",
    "Spanish La Liga",
    "NBA",
    "NFL",
    "Italian Serie A",
  ];

  useEffect(() => {
    console.log("🔥 HomeScreen mounted, loading data...");

    // Load favorites on mount
    dispatch(loadFavorites());

    // Fetch teams for default league
    dispatch(fetchTeamsByLeague(currentLeague));
  }, [dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchTeamsByLeague(currentLeague));
    setRefreshing(false);
  };

  const handleSearch = () => {
    if (localSearch.trim()) {
      dispatch(setSearchQuery(localSearch));
      dispatch(searchTeams(localSearch));
    }
  };

  const handleLeagueChange = (league) => {
    dispatch(setCurrentLeague(league));
    dispatch(fetchTeamsByLeague(league));
    setLocalSearch("");
  };

  const handleToggleFavorite = (team) => {
    dispatch(toggleFavorite(team));
  };

  const isFavorite = (teamId) => {
    return favorites.some((fav) => fav.id === teamId);
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const styles = createStyles(theme);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitials(user?.firstName || "User")}
            </Text>
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.welcomeText}>Hey! 👋</Text>
            <Text style={styles.userName}>
              {user?.firstName || "User"} {user?.lastName || ""}
            </Text>
            <Text style={styles.userEmail}>{user?.email || ""}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={theme.text} />
          <View style={styles.notificationBadge} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Feather name="search" size={20} color={theme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search teams..."
            placeholderTextColor={theme.textLight}
            value={localSearch}
            onChangeText={setLocalSearch}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {localSearch.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setLocalSearch("");
                dispatch(fetchTeamsByLeague(currentLeague));
              }}
            >
              <Feather name="x" size={20} color={theme.textLight} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* League Selector */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popular Leagues</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {popularLeagues.map((league, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.leagueChip,
                currentLeague === league && styles.leagueChipActive,
              ]}
              onPress={() => handleLeagueChange(league)}
            >
              <Text
                style={[
                  styles.leagueChipText,
                  currentLeague === league && styles.leagueChipTextActive,
                ]}
              >
                {league}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{teams.length}</Text>
          <Text style={styles.statLabel}>Teams</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{favorites.length}</Text>
          <Text style={styles.statLabel}>Favorites</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{popularLeagues.length}</Text>
          <Text style={styles.statLabel}>Leagues</Text>
        </View>
      </View>

      {/* Teams List */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {searchQuery ? "Search Results" : currentLeague}
          </Text>
          {!isLoading && (
            <Text style={styles.countText}>{teams.length} teams</Text>
          )}
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={styles.loadingText}>Loading teams...</Text>
          </View>
        ) : teams.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="inbox" size={48} color={theme.textLight} />
            <Text style={styles.emptyText}>No teams found</Text>
            <Text style={styles.emptySubtext}>
              Try searching for a different team or league
            </Text>
          </View>
        ) : (
          teams.map((team) => (
            <TouchableOpacity
              key={team.id}
              style={styles.teamCard}
              onPress={() => navigation.navigate("Details", { team })}
            >
              <View style={styles.teamImageContainer}>
                {team.image ? (
                  <Image
                    source={{ uri: team.image }}
                    style={styles.teamImage}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.teamImagePlaceholder}>
                    <Feather name="shield" size={32} color={theme.primary} />
                  </View>
                )}
              </View>

              <View style={styles.teamInfo}>
                <Text style={styles.teamTitle} numberOfLines={1}>
                  {team.title}
                </Text>
                <View style={styles.teamMeta}>
                  <Feather
                    name="map-pin"
                    size={14}
                    color={theme.textSecondary}
                  />
                  <Text style={styles.teamMetaText} numberOfLines={1}>
                    {team.location}
                  </Text>
                </View>
                <View style={styles.teamMeta}>
                  <Feather name="award" size={14} color={theme.textSecondary} />
                  <Text style={styles.teamMetaText} numberOfLines={1}>
                    {team.league}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.favoriteButton}
                onPress={(e) => {
                  e.stopPropagation();
                  handleToggleFavorite(team);
                }}
              >
                <Feather
                  name="heart"
                  size={22}
                  color={isFavorite(team.id) ? theme.error : theme.textLight}
                  fill={isFavorite(team.id) ? theme.error : "transparent"}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      paddingHorizontal: 20,
      paddingTop: 60,
      paddingBottom: 20,
      backgroundColor: theme.background,
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    avatar: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: theme.primary,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    avatarText: {
      fontSize: 24,
      fontWeight: "bold",
      color: theme.white,
    },
    headerTextContainer: {
      flex: 1,
    },
    welcomeText: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    userName: {
      fontSize: 20,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 2,
    },
    userEmail: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    notificationButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.surface,
      justifyContent: "center",
      alignItems: "center",
      position: "relative",
    },
    notificationBadge: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.error,
      borderWidth: 2,
      borderColor: theme.surface,
    },
    searchSection: {
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      height: 50,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      marginLeft: 12,
      color: theme.text,
    },
    section: {
      paddingHorizontal: 20,
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: "bold",
      marginBottom: 12,
      color: theme.text,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    countText: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    leagueChip: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      marginRight: 10,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    leagueChipActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    leagueChipText: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.text,
    },
    leagueChipTextActive: {
      color: theme.white,
    },
    statsContainer: {
      flexDirection: "row",
      marginHorizontal: 20,
      marginBottom: 24,
      borderRadius: 16,
      padding: 20,
      backgroundColor: theme.surface,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    statCard: {
      flex: 1,
      alignItems: "center",
    },
    statNumber: {
      fontSize: 32,
      fontWeight: "bold",
      marginBottom: 4,
      color: theme.primary,
    },
    statLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    statDivider: {
      width: 1,
      marginHorizontal: 8,
      backgroundColor: theme.border,
    },
    loadingContainer: {
      paddingVertical: 40,
      alignItems: "center",
    },
    loadingText: {
      marginTop: 12,
      fontSize: 16,
      color: theme.textSecondary,
    },
    emptyContainer: {
      paddingVertical: 40,
      alignItems: "center",
    },
    emptyText: {
      fontSize: 18,
      fontWeight: "600",
      marginTop: 12,
      color: theme.text,
    },
    emptySubtext: {
      fontSize: 14,
      marginTop: 4,
      color: theme.textSecondary,
    },
    teamCard: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 16,
      padding: 12,
      marginBottom: 12,
      backgroundColor: theme.surface,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    teamImageContainer: {
      width: 60,
      height: 60,
      marginRight: 12,
    },
    teamImage: {
      width: "100%",
      height: "100%",
    },
    teamImagePlaceholder: {
      width: "100%",
      height: "100%",
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.primary + "15",
    },
    teamInfo: {
      flex: 1,
    },
    teamTitle: {
      fontSize: 16,
      fontWeight: "600",
      marginBottom: 4,
      color: theme.text,
    },
    teamMeta: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 4,
    },
    teamMetaText: {
      fontSize: 13,
      marginLeft: 6,
      flex: 1,
      color: theme.textSecondary,
    },
    favoriteButton: {
      width: 40,
      height: 40,
      justifyContent: "center",
      alignItems: "center",
    },
  });

export default HomeScreen;
