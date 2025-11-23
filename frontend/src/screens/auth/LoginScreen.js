import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Formik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import {
  login,
  clearError,
  selectIsLoading,
  selectLoginError,
} from "../../store/slices/authSlice";
import { loginValidationSchema } from "../../utils/validation";
import { useTheme } from "../../contexts/ThemeContext";
import { COLORS } from "../../constants/colors";

/**
 * Login Screen Component
 */
const LoginScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectIsLoading);
  const loginError = useSelector(selectLoginError);
  const { theme } = useTheme();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Clear errors when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  /**
   * Handle login submission
   */
  const onSubmit = async (values) => {
    dispatch(clearError());

    const result = await dispatch(
      login({ username: values.email, password: values.password })
    );

    if (login.rejected.match(result)) {
      Alert.alert(
        "Login Failed",
        result.payload || "Invalid credentials. Try: emilys / emilyspass",
        [{ text: "OK" }]
      );
    }
  };

  /**
   * Navigate to registration screen
   */
  const goToRegister = () => {
    navigation.navigate("Register");
  };

  const styles = createStyles(theme);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Feather name="activity" size={60} color={theme.primary} />
          </View>
          <Text style={styles.title}>Welcome Back!</Text>
          <Text style={styles.subtitle}>Login to continue to Sportify</Text>
        </View>

        {/* Form Section */}
        <Formik
          initialValues={{
            email: "emilys",
            password: "emilyspass",
          }}
          validationSchema={loginValidationSchema}
          onSubmit={onSubmit}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
            isValid,
          }) => (
            <View style={styles.form}>
              {/* Email/Username Input */}
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Email or Username</Text>
                <View
                  style={[
                    styles.inputContainer,
                    touched.email && errors.email && styles.inputError,
                  ]}
                >
                  <Feather
                    name="user"
                    size={20}
                    color={theme.textSecondary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your email or username"
                    placeholderTextColor={theme.textLight}
                    value={values.email}
                    onChangeText={handleChange("email")}
                    onBlur={handleBlur("email")}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    returnKeyType="next"
                  />
                  {values.email.length > 0 && (
                    <TouchableOpacity onPress={() => handleChange("email")("")}>
                      <Feather name="x" size={18} color={theme.textLight} />
                    </TouchableOpacity>
                  )}
                </View>
                {touched.email && errors.email && (
                  <View style={styles.errorContainer}>
                    <Feather
                      name="alert-circle"
                      size={14}
                      color={theme.error}
                    />
                    <Text style={styles.errorText}>{errors.email}</Text>
                  </View>
                )}
              </View>

              {/* Password Input */}
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Password</Text>
                <View
                  style={[
                    styles.inputContainer,
                    touched.password && errors.password && styles.inputError,
                  ]}
                >
                  <Feather
                    name="lock"
                    size={20}
                    color={theme.textSecondary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor={theme.textLight}
                    value={values.password}
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                    secureTextEntry={!showPassword}
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                  >
                    <Feather
                      name={showPassword ? "eye" : "eye-off"}
                      size={20}
                      color={theme.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
                {touched.password && errors.password && (
                  <View style={styles.errorContainer}>
                    <Feather
                      name="alert-circle"
                      size={14}
                      color={theme.error}
                    />
                    <Text style={styles.errorText}>{errors.password}</Text>
                  </View>
                )}
              </View>

              {/* Remember Me & Forgot Password */}
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={styles.rememberMeContainer}
                  onPress={() => setRememberMe(!rememberMe)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      rememberMe && styles.checkboxChecked,
                    ]}
                  >
                    {rememberMe && (
                      <Feather name="check" size={14} color={theme.white} />
                    )}
                  </View>
                  <Text style={styles.rememberMeText}>Remember me</Text>
                </TouchableOpacity>

                <TouchableOpacity>
                  <Text style={styles.forgotPasswordText}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Test Credentials Info */}
              <View style={styles.infoBox}>
                <Feather name="info" size={16} color={theme.info} />
                <Text style={styles.infoText}>
                  Test credentials: emilys / emilyspass
                </Text>
              </View>

              {/* Login Button */}
              <TouchableOpacity
                style={[
                  styles.loginButton,
                  (!isValid || isLoading) && styles.loginButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={!isValid || isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={theme.white} size="small" />
                ) : (
                  <>
                    <Text style={styles.loginButtonText}>Login</Text>
                    <Feather
                      name="arrow-right"
                      size={20}
                      color={theme.white}
                      style={styles.loginButtonIcon}
                    />
                  </>
                )}
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social Login Buttons */}
              <View style={styles.socialButtons}>
                <TouchableOpacity style={styles.socialButton}>
                  <Feather name="facebook" size={20} color="#3b5998" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialButton}>
                  <Feather name="twitter" size={20} color="#1DA1F2" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialButton}>
                  <Feather name="mail" size={20} color="#EA4335" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Formik>

        {/* Sign Up Link */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={goToRegister}>
            <Text style={styles.signUpText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 40,
    },
    header: {
      alignItems: "center",
      marginBottom: 40,
    },
    logoContainer: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.primary + "15",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: theme.textSecondary,
    },
    form: {
      width: "100%",
    },
    inputWrapper: {
      marginBottom: 20,
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 8,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: theme.border,
      height: 56,
    },
    inputError: {
      borderColor: theme.error,
    },
    inputIcon: {
      marginRight: 12,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: theme.text,
    },
    eyeIcon: {
      padding: 4,
    },
    errorContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 6,
      marginLeft: 4,
    },
    errorText: {
      color: theme.error,
      fontSize: 13,
      marginLeft: 6,
    },
    optionsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
    },
    rememberMeContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 4,
      borderWidth: 2,
      borderColor: theme.border,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 8,
    },
    checkboxChecked: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    rememberMeText: {
      fontSize: 14,
      color: theme.text,
    },
    forgotPasswordText: {
      fontSize: 14,
      color: theme.primary,
      fontWeight: "600",
    },
    infoBox: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.info + "15",
      padding: 12,
      borderRadius: 8,
      marginBottom: 24,
    },
    infoText: {
      flex: 1,
      color: theme.info,
      fontSize: 13,
      marginLeft: 8,
    },
    loginButton: {
      flexDirection: "row",
      backgroundColor: theme.primary,
      height: 56,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 24,
      elevation: 3,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
    },
    loginButtonDisabled: {
      backgroundColor: theme.textLight,
      elevation: 0,
    },
    loginButtonText: {
      color: theme.white,
      fontSize: 18,
      fontWeight: "600",
    },
    loginButtonIcon: {
      marginLeft: 8,
    },
    divider: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 24,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.border,
    },
    dividerText: {
      marginHorizontal: 16,
      fontSize: 14,
      color: theme.textSecondary,
    },
    socialButtons: {
      flexDirection: "row",
      justifyContent: "center",
      gap: 16,
      marginBottom: 24,
    },
    socialButton: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: theme.surface,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: "auto",
    },
    footerText: {
      fontSize: 15,
      color: theme.textSecondary,
    },
    signUpText: {
      fontSize: 15,
      color: theme.primary,
      fontWeight: "600",
    },
  });

export default LoginScreen;
