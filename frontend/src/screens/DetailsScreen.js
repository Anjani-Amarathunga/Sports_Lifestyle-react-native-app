import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import {
  toggleFavorite,
  selectFavorites,
} from "../store/slices/favoritesSlice";
import { useTheme } from "../contexts/ThemeContext";
import { COLORS } from "../constants/colors";

const DetailsScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { theme } = useTheme();
  const { team } = route.params || {};
  const favorites = useSelector(selectFavorites);

  const isFavorite = favorites.some((fav) => fav.id === team?.id);

  const handleToggleFavorite = () => {
    if (team) {
      dispatch(toggleFavorite(team));
    }
  };

  const openURL = (url) => {
    if (url) {
      const formattedURL = url.startsWith("http") ? url : `https://${url}`;
      Linking.openURL(formattedURL).catch((err) =>
        console.error("Error opening URL:", err)
      );
    }
  };

  const styles = createStyles(theme);

  if (!team) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Feather name="arrow-left" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Team Details</Text>
          <View style={{ width: 44 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Feather name="alert-circle" size={64} color={theme.textLight} />
          <Text style={styles.emptyText}>No team data available</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Team Details</Text>
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={handleToggleFavorite}
        >
          <Feather
            name="heart"
            size={24}
            color={isFavorite ? theme.error : theme.text}
            fill={isFavorite ? theme.error : "transparent"}
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.teamBadgeContainer}>
            {team.image ? (
              <Image
                source={{ uri: team.image }}
                style={styles.teamBadge}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.teamBadgePlaceholder}>
                <Feather name="shield" size={64} color={theme.primary} />
              </View>
            )}
          </View>
          <Text style={styles.teamName}>{team.title}</Text>
          {team.sport && (
            <View style={styles.sportBadge}>
              <Text style={styles.sportBadgeText}>{team.sport}</Text>
            </View>
          )}
        </View>

        {/* Quick Info Cards */}
        <View style={styles.quickInfoContainer}>
          {team.league && (
            <View style={styles.infoCard}>
              <Feather name="award" size={20} color={theme.primary} />
              <Text style={styles.infoLabel}>League</Text>
              <Text style={styles.infoValue}>{team.league}</Text>
            </View>
          )}

          {team.founded && (
            <View style={styles.infoCard}>
              <Feather name="calendar" size={20} color={theme.primary} />
              <Text style={styles.infoLabel}>Founded</Text>
              <Text style={styles.infoValue}>{team.founded}</Text>
            </View>
          )}

          {team.stadium && (
            <View style={styles.infoCard}>
              <Feather name="home" size={20} color={theme.primary} />
              <Text style={styles.infoLabel}>Stadium</Text>
              <Text style={styles.infoValue} numberOfLines={2}>
                {team.stadium}
              </Text>
            </View>
          )}
        </View>

        {/* Location */}
        {team.location && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>
            <View style={styles.locationCard}>
              <Feather name="map-pin" size={20} color={theme.primary} />
              <Text style={styles.locationText}>{team.location}</Text>
            </View>
          </View>
        )}

        {/* Description */}
        {team.description_full && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>{team.description_full}</Text>
          </View>
        )}

        {/* Social Media */}
        {(team.website || team.facebook || team.twitter || team.instagram) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Connect</Text>
            <View style={styles.socialContainer}>
              {team.website && (
                <TouchableOpacity
                  style={styles.socialButton}
                  onPress={() => openURL(team.website)}
                >
                  <Feather name="globe" size={22} color={theme.text} />
                  <Text style={styles.socialButtonText}>Website</Text>
                </TouchableOpacity>
              )}

              {team.facebook && (
                <TouchableOpacity
                  style={styles.socialButton}
                  onPress={() =>
                    openURL(`https://facebook.com/${team.facebook}`)
                  }
                >
                  <Feather name="facebook" size={22} color="#3b5998" />
                  <Text style={styles.socialButtonText}>Facebook</Text>
                </TouchableOpacity>
              )}

              {team.twitter && (
                <TouchableOpacity
                  style={styles.socialButton}
                  onPress={() => openURL(`https://twitter.com/${team.twitter}`)}
                >
                  <Feather name="twitter" size={22} color="#1DA1F2" />
                  <Text style={styles.socialButtonText}>Twitter</Text>
                </TouchableOpacity>
              )}

              {team.instagram && (
                <TouchableOpacity
                  style={styles.socialButton}
                  onPress={() =>
                    openURL(`https://instagram.com/${team.instagram}`)
                  }
                >
                  <Feather name="instagram" size={22} color="#E1306C" />
                  <Text style={styles.socialButtonText}>Instagram</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Add to Favorites CTA */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[
              styles.favoriteButtonLarge,
              isFavorite && styles.favoriteButtonLargeActive,
            ]}
            onPress={handleToggleFavorite}
          >
            <Feather
              name={isFavorite ? "heart" : "heart"}
              size={24}
              color={isFavorite ? theme.white : theme.primary}
              fill={isFavorite ? theme.white : "transparent"}
            />
            <Text
              style={[
                styles.favoriteButtonLargeText,
                isFavorite && styles.favoriteButtonLargeTextActive,
              ]}
            >
              {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
      paddingBottom: 16,
    },
    backButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.surface,
      justifyContent: "center",
      alignItems: "center",
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.text,
    },
    favoriteButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.surface,
      justifyContent: "center",
      alignItems: "center",
    },
    heroSection: {
      alignItems: "center",
      paddingVertical: 32,
      paddingHorizontal: 20,
    },
    teamBadgeContainer: {
      width: 140,
      height: 140,
      marginBottom: 20,
    },
    teamBadge: {
      width: "100%",
      height: "100%",
    },
    teamBadgePlaceholder: {
      width: "100%",
      height: "100%",
      backgroundColor: theme.primary + "15",
      borderRadius: 70,
      justifyContent: "center",
      alignItems: "center",
    },
    teamName: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 12,
      textAlign: "center",
    },
    sportBadge: {
      backgroundColor: theme.primary + "20",
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    sportBadgeText: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.primary,
    },
    quickInfoContainer: {
      flexDirection: "row",
      paddingHorizontal: 20,
      marginBottom: 24,
      gap: 12,
    },
    infoCard: {
      flex: 1,
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
      alignItems: "center",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    infoLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 8,
      marginBottom: 4,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.text,
      textAlign: "center",
    },
    section: {
      paddingHorizontal: 20,
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 12,
    },
    locationCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 16,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    locationText: {
      fontSize: 16,
      color: theme.text,
      marginLeft: 12,
      flex: 1,
    },
    description: {
      fontSize: 16,
      color: theme.textSecondary,
      lineHeight: 24,
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 16,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    socialContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
    },
    socialButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      minWidth: "48%",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    socialButtonText: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.text,
      marginLeft: 8,
    },
    favoriteButtonLarge: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.surface,
      borderWidth: 2,
      borderColor: theme.primary,
      height: 56,
      borderRadius: 12,
      elevation: 2,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
    },
    favoriteButtonLargeActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    favoriteButtonLargeText: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.primary,
      marginLeft: 12,
    },
    favoriteButtonLargeTextActive: {
      color: theme.white,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 40,
    },
    emptyText: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.text,
      marginTop: 16,
    },
  });

export default DetailsScreen;
