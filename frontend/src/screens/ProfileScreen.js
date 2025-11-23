import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { logout, selectUser } from "../store/slices/authSlice";
import { useTheme } from "../contexts/ThemeContext";
import { COLORS } from "../constants/colors";

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { isDarkMode, toggleTheme, theme } = useTheme();

  const getInitials = (name) => {
    if (!name) return "TU";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const onLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => dispatch(logout()),
      },
    ]);
  };

  const menuItems = [
    {
      id: 1,
      title: "Edit Profile",
      icon: "edit",
      onPress: () => Alert.alert("Edit Profile", "Coming soon!"),
    },
    {
      id: 2,
      title: "Settings",
      icon: "settings",
      onPress: () => Alert.alert("Settings", "Coming soon!"),
    },
    {
      id: 3,
      title: "Notifications",
      icon: "bell",
      onPress: () => Alert.alert("Notifications", "Coming soon!"),
    },
    {
      id: 4,
      title: "Privacy",
      icon: "shield",
      onPress: () => Alert.alert("Privacy", "Coming soon!"),
    },
    {
      id: 5,
      title: "Help & Support",
      icon: "help-circle",
      onPress: () => Alert.alert("Help & Support", "Coming soon!"),
    },
  ];

  const styles = createStyles(theme);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitials(user?.firstName || "Test User")}
            </Text>
          </View>
        </View>

        <Text style={styles.userName}>
          {user?.firstName || "Test"} {user?.lastName || "User"}
        </Text>
        <Text style={styles.userEmail}>
          {user?.email || "test1@example.com"}
        </Text>
        <Text style={styles.userUsername}>
          @{user?.username || "testuser1"}
        </Text>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>24</Text>
          <Text style={styles.statLabel}>Activities</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>12</Text>
          <Text style={styles.statLabel}>Following</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>8</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </View>
      </View>

      {/* Dark Mode Toggle */}
      <View style={styles.darkModeContainer}>
        <View style={styles.darkModeLeft}>
          <View style={styles.darkModeIconContainer}>
            <Feather
              name={isDarkMode ? "moon" : "sun"}
              size={22}
              color={theme.primary}
            />
          </View>
          <View>
            <Text style={styles.darkModeTitle}>Dark Mode</Text>
            <Text style={styles.darkModeSubtitle}>
              {isDarkMode ? "Enabled" : "Disabled"}
            </Text>
          </View>
        </View>
        <Switch
          value={isDarkMode}
          onValueChange={toggleTheme}
          trackColor={{ false: theme.border, true: theme.primary + "80" }}
          thumbColor={isDarkMode ? theme.primary : theme.surface}
        />
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.menuItem,
              index === menuItems.length - 1 && styles.menuItemLast,
            ]}
            onPress={item.onPress}
          >
            <View style={styles.menuItemLeft}>
              <Feather name={item.icon} size={22} color={theme.text} />
              <Text style={styles.menuItemText}>{item.title}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.textLight} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
        <Feather name="log-out" size={20} color={theme.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* Version Info */}
      <Text style={styles.versionText}>Version 1.0.0</Text>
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
      alignItems: "center",
      paddingVertical: 40,
      paddingHorizontal: 20,
      backgroundColor: theme.background,
    },
    avatarContainer: {
      marginBottom: 16,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.primary,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 4,
      borderColor: theme.surface,
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    avatarText: {
      fontSize: 40,
      fontWeight: "bold",
      color: theme.white,
    },
    userName: {
      fontSize: 24,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 4,
    },
    userEmail: {
      fontSize: 15,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    userUsername: {
      fontSize: 16,
      color: theme.primary,
      fontWeight: "600",
    },
    statsContainer: {
      flexDirection: "row",
      backgroundColor: theme.surface,
      marginHorizontal: 20,
      marginBottom: 24,
      borderRadius: 16,
      padding: 20,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    statItem: {
      flex: 1,
      alignItems: "center",
    },
    statValue: {
      fontSize: 24,
      fontWeight: "bold",
      color: theme.primary,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    statDivider: {
      width: 1,
      backgroundColor: theme.border,
      marginHorizontal: 8,
    },
    darkModeContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: theme.surface,
      marginHorizontal: 20,
      marginBottom: 24,
      borderRadius: 16,
      padding: 20,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    darkModeLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    darkModeIconContainer: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.primary + "15",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 16,
    },
    darkModeTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 2,
    },
    darkModeSubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    menuContainer: {
      backgroundColor: theme.surface,
      marginHorizontal: 20,
      borderRadius: 16,
      overflow: "hidden",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    menuItemLast: {
      borderBottomWidth: 0,
    },
    menuItemLeft: {
      flexDirection: "row",
      alignItems: "center",
    },
    menuItemText: {
      fontSize: 16,
      color: theme.text,
      marginLeft: 16,
      fontWeight: "500",
    },
    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.surface,
      marginHorizontal: 20,
      marginTop: 24,
      paddingVertical: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.error + "30",
      elevation: 1,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    logoutText: {
      fontSize: 16,
      color: theme.error,
      fontWeight: "600",
      marginLeft: 8,
    },
    versionText: {
      textAlign: "center",
      color: theme.textLight,
      fontSize: 14,
      marginTop: 24,
      marginBottom: 40,
    },
  });

export default ProfileScreen;
