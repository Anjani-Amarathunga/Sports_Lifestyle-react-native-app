import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite, loadFavorites } from "../store/slices/favoritesSlice";
import { useTheme } from "../contexts/ThemeContext";
import { COLORS } from "../constants/colors";

const FavoritesScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { theme } = useTheme();

  // Safe selectors with fallbacks
  const favorites = useSelector((state) => state.favorites?.items || []);
  const isLoading = useSelector((state) => state.favorites?.isLoading || false);

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(loadFavorites());
    setRefreshing(false);
  };

  const handleRemoveFavorite = (team) => {
    dispatch(toggleFavorite(team));
  };

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Favorites</Text>
          <Text style={styles.headerSubtitle}>
            {favorites.length} {favorites.length === 1 ? "team" : "teams"} saved
          </Text>
        </View>
      </View>

      {favorites.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyScrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Feather name="heart" size={64} color={theme.textLight} />
            </View>
            <Text style={styles.emptyTitle}>No Favorites Yet</Text>
            <Text style={styles.emptySubtitle}>
              Start adding your favorite teams to see them here
            </Text>
            <TouchableOpacity
              style={styles.exploreButton}
              onPress={() => navigation.navigate("Home")}
            >
              <Text style={styles.exploreButtonText}>Explore Teams</Text>
              <Feather name="arrow-right" size={18} color={theme.white} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {favorites.map((team) => (
            <TouchableOpacity
              key={team.id}
              style={styles.favoriteCard}
              onPress={() => navigation.navigate("Details", { team })}
            >
              <View style={styles.cardContent}>
                <View style={styles.imageContainer}>
                  {team.image ? (
                    <Image
                      source={{ uri: team.image }}
                      style={styles.teamImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Feather name="shield" size={28} color={theme.primary} />
                    </View>
                  )}
                </View>

                <View style={styles.infoContainer}>
                  <Text style={styles.teamTitle} numberOfLines={1}>
                    {team.title}
                  </Text>

                  {team.league && (
                    <View style={styles.detailRow}>
                      <Feather
                        name="award"
                        size={14}
                        color={theme.textSecondary}
                      />
                      <Text style={styles.detailText} numberOfLines={1}>
                        {team.league}
                      </Text>
                    </View>
                  )}

                  {team.location && (
                    <View style={styles.detailRow}>
                      <Feather
                        name="map-pin"
                        size={14}
                        color={theme.textSecondary}
                      />
                      <Text style={styles.detailText} numberOfLines={1}>
                        {team.location}
                      </Text>
                    </View>
                  )}

                  {team.sport && (
                    <View style={styles.sportBadge}>
                      <Text style={styles.sportBadgeText}>{team.sport}</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.heartButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleRemoveFavorite(team);
                  }}
                >
                  <Feather
                    name="heart"
                    size={22}
                    color={theme.error}
                    fill={theme.error}
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}

          {/* Bottom padding */}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}
    </View>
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
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 60,
      paddingBottom: 20,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    scrollContent: {
      paddingHorizontal: 20,
    },
    emptyScrollContent: {
      flexGrow: 1,
    },
    favoriteCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    cardContent: {
      flexDirection: "row",
      alignItems: "center",
    },
    imageContainer: {
      width: 60,
      height: 60,
      marginRight: 16,
    },
    teamImage: {
      width: "100%",
      height: "100%",
    },
    imagePlaceholder: {
      width: "100%",
      height: "100%",
      backgroundColor: theme.primary + "15",
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
    },
    infoContainer: {
      flex: 1,
    },
    teamTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 6,
    },
    detailRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 4,
    },
    detailText: {
      fontSize: 13,
      color: theme.textSecondary,
      marginLeft: 6,
      flex: 1,
    },
    sportBadge: {
      backgroundColor: theme.primary + "15",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      alignSelf: "flex-start",
      marginTop: 6,
    },
    sportBadgeText: {
      fontSize: 11,
      fontWeight: "600",
      color: theme.primary,
    },
    heartButton: {
      width: 40,
      height: 40,
      justifyContent: "center",
      alignItems: "center",
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 40,
    },
    emptyIconContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: theme.border,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 24,
    },
    emptyTitle: {
      fontSize: 24,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: "center",
      marginBottom: 32,
    },
    exploreButton: {
      flexDirection: "row",
      backgroundColor: theme.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: "center",
      elevation: 3,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
    },
    exploreButtonText: {
      color: theme.white,
      fontSize: 16,
      fontWeight: "600",
      marginRight: 8,
    },
  });

export default FavoritesScreen;
