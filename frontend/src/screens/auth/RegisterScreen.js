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
  register,
  clearError,
  selectIsLoading,
  selectRegisterError,
} from "../../store/slices/authSlice";
import { registerValidationSchema } from "../../utils/validation";
import { useTheme } from "../../contexts/ThemeContext";
import { COLORS } from "../../constants/colors";

/**
 * Registration Screen Component
 */
const RegisterScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectIsLoading);
  const registerError = useSelector(selectRegisterError);
  const { theme } = useTheme();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Clear errors when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  /**
   * Calculate password strength
   */
  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[@$!%*?&#]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  /**
   * Get password strength label and color
   */
  const getPasswordStrengthInfo = () => {
    const info = [
      { label: "Very Weak", color: theme.error },
      { label: "Weak", color: "#FF8C00" },
      { label: "Fair", color: theme.warning },
      { label: "Good", color: "#90EE90" },
      { label: "Strong", color: theme.success },
    ];
    return info[passwordStrength] || info[0];
  };

  /**
   * Handle registration submission
   */
  const onSubmit = async (values) => {
    if (!acceptTerms) {
      Alert.alert("Terms Required", "Please accept the terms and conditions");
      return;
    }

    dispatch(clearError());

    const userData = {
      username: values.username,
      email: values.email,
      firstName: values.firstName,
      lastName: values.lastName,
      password: values.password,
    };

    const result = await dispatch(register(userData));

    if (register.fulfilled.match(result)) {
      Alert.alert(
        "Registration Successful!",
        "Your account has been created. Please login with test credentials: emilys / emilyspass",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Login"),
          },
        ]
      );
    } else {
      Alert.alert("Registration Failed", result.payload || "Please try again");
    }
  };

  /**
   * Navigate back to login
   */
  const goToLogin = () => {
    navigation.navigate("Login");
  };

  const styles = createStyles(theme);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header with Back Button */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={goToLogin} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Account</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Feather name="user-plus" size={50} color={theme.primary} />
          </View>
          <Text style={styles.title}>Join Sportify</Text>
          <Text style={styles.subtitle}>
            Create your account to get started
          </Text>
        </View>

        {/* Form Section */}
        <Formik
          initialValues={{
            username: "",
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: "",
          }}
          validationSchema={registerValidationSchema}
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
              {/* Username Input */}
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>
                  Username <Text style={styles.required}>*</Text>
                </Text>
                <View
                  style={[
                    styles.inputContainer,
                    touched.username && errors.username && styles.inputError,
                  ]}
                >
                  <Feather
                    name="at-sign"
                    size={20}
                    color={theme.textSecondary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Choose a username"
                    placeholderTextColor={theme.textLight}
                    value={values.username}
                    onChangeText={handleChange("username")}
                    onBlur={handleBlur("username")}
                    autoCapitalize="none"
                  />
                </View>
                {touched.username && errors.username && (
                  <View style={styles.errorContainer}>
                    <Feather
                      name="alert-circle"
                      size={14}
                      color={theme.error}
                    />
                    <Text style={styles.errorText}>{errors.username}</Text>
                  </View>
                )}
              </View>

              {/* First Name & Last Name Row */}
              <View style={styles.row}>
                <View style={[styles.inputWrapper, styles.halfInput]}>
                  <Text style={styles.label}>
                    First Name <Text style={styles.required}>*</Text>
                  </Text>
                  <View
                    style={[
                      styles.inputContainer,
                      touched.firstName &&
                        errors.firstName &&
                        styles.inputError,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="First name"
                      placeholderTextColor={theme.textLight}
                      value={values.firstName}
                      onChangeText={handleChange("firstName")}
                      onBlur={handleBlur("firstName")}
                    />
                  </View>
                  {touched.firstName && errors.firstName && (
                    <Text style={styles.errorTextSmall}>
                      {errors.firstName}
                    </Text>
                  )}
                </View>

                <View style={[styles.inputWrapper, styles.halfInput]}>
                  <Text style={styles.label}>
                    Last Name <Text style={styles.required}>*</Text>
                  </Text>
                  <View
                    style={[
                      styles.inputContainer,
                      touched.lastName && errors.lastName && styles.inputError,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="Last name"
                      placeholderTextColor={theme.textLight}
                      value={values.lastName}
                      onChangeText={handleChange("lastName")}
                      onBlur={handleBlur("lastName")}
                    />
                  </View>
                  {touched.lastName && errors.lastName && (
                    <Text style={styles.errorTextSmall}>{errors.lastName}</Text>
                  )}
                </View>
              </View>

              {/* Email Input */}
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>
                  Email <Text style={styles.required}>*</Text>
                </Text>
                <View
                  style={[
                    styles.inputContainer,
                    touched.email && errors.email && styles.inputError,
                  ]}
                >
                  <Feather
                    name="mail"
                    size={20}
                    color={theme.textSecondary}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="your@email.com"
                    placeholderTextColor={theme.textLight}
                    value={values.email}
                    onChangeText={handleChange("email")}
                    onBlur={handleBlur("email")}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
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
                <Text style={styles.label}>
                  Password <Text style={styles.required}>*</Text>
                </Text>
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
                    placeholder="Create a password"
                    placeholderTextColor={theme.textLight}
                    value={values.password}
                    onChangeText={(text) => {
                      handleChange("password")(text);
                      calculatePasswordStrength(text);
                    }}
                    onBlur={handleBlur("password")}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Feather
                      name={showPassword ? "eye" : "eye-off"}
                      size={20}
                      color={theme.textSecondary}
                    />
                  </TouchableOpacity>
                </View>

                {/* Password Strength Indicator */}
                {values.password.length > 0 && (
                  <View style={styles.strengthContainer}>
                    <View style={styles.strengthBar}>
                      <View
                        style={[
                          styles.strengthFill,
                          {
                            width: `${(passwordStrength / 5) * 100}%`,
                            backgroundColor: getPasswordStrengthInfo().color,
                          },
                        ]}
                      />
                    </View>
                    <Text
                      style={[
                        styles.strengthText,
                        { color: getPasswordStrengthInfo().color },
                      ]}
                    >
                      {getPasswordStrengthInfo().label}
                    </Text>
                  </View>
                )}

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

              {/* Confirm Password Input */}
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>
                  Confirm Password <Text style={styles.required}>*</Text>
                </Text>
                <View
                  style={[
                    styles.inputContainer,
                    touched.confirmPassword &&
                      errors.confirmPassword &&
                      styles.inputError,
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
                    placeholder="Confirm your password"
                    placeholderTextColor={theme.textLight}
                    value={values.confirmPassword}
                    onChangeText={handleChange("confirmPassword")}
                    onBlur={handleBlur("confirmPassword")}
                    secureTextEntry={!showConfirmPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    <Feather
                      name={showConfirmPassword ? "eye" : "eye-off"}
                      size={20}
                      color={theme.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
                {touched.confirmPassword && errors.confirmPassword && (
                  <View style={styles.errorContainer}>
                    <Feather
                      name="alert-circle"
                      size={14}
                      color={theme.error}
                    />
                    <Text style={styles.errorText}>
                      {errors.confirmPassword}
                    </Text>
                  </View>
                )}
              </View>

              {/* Terms and Conditions */}
              <TouchableOpacity
                style={styles.termsContainer}
                onPress={() => setAcceptTerms(!acceptTerms)}
              >
                <View
                  style={[
                    styles.checkbox,
                    acceptTerms && styles.checkboxChecked,
                  ]}
                >
                  {acceptTerms && (
                    <Feather name="check" size={14} color={theme.white} />
                  )}
                </View>
                <Text style={styles.termsText}>
                  I accept the{" "}
                  <Text style={styles.termsLink}>Terms and Conditions</Text> and{" "}
                  <Text style={styles.termsLink}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>

              {/* Register Button */}
              <TouchableOpacity
                style={[
                  styles.registerButton,
                  (!isValid || isLoading || !acceptTerms) &&
                    styles.registerButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={!isValid || isLoading || !acceptTerms}
              >
                {isLoading ? (
                  <ActivityIndicator color={theme.white} size="small" />
                ) : (
                  <>
                    <Text style={styles.registerButtonText}>
                      Create Account
                    </Text>
                    <Feather
                      name="arrow-right"
                      size={20}
                      color={theme.white}
                      style={styles.buttonIcon}
                    />
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </Formik>

        {/* Login Link */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={goToLogin}>
            <Text style={styles.loginText}>Login</Text>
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
    headerBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingTop: 50,
      paddingBottom: 10,
      backgroundColor: theme.background,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: "center",
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.text,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingBottom: 40,
    },
    header: {
      alignItems: "center",
      marginTop: 20,
      marginBottom: 30,
    },
    logoContainer: {
      width: 90,
      height: 90,
      borderRadius: 45,
      backgroundColor: theme.primary + "15",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 16,
    },
    title: {
      fontSize: 26,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 6,
    },
    subtitle: {
      fontSize: 15,
      color: theme.textSecondary,
    },
    form: {
      width: "100%",
    },
    inputWrapper: {
      marginBottom: 16,
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    halfInput: {
      width: "48%",
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 8,
    },
    required: {
      color: theme.error,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: theme.border,
      height: 52,
    },
    inputError: {
      borderColor: theme.error,
    },
    inputIcon: {
      marginRight: 12,
    },
    input: {
      flex: 1,
      fontSize: 15,
      color: theme.text,
    },
    errorContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 6,
      marginLeft: 4,
    },
    errorText: {
      color: theme.error,
      fontSize: 12,
      marginLeft: 6,
    },
    errorTextSmall: {
      color: theme.error,
      fontSize: 11,
      marginTop: 4,
    },
    strengthContainer: {
      marginTop: 8,
    },
    strengthBar: {
      height: 4,
      backgroundColor: theme.border,
      borderRadius: 2,
      overflow: "hidden",
    },
    strengthFill: {
      height: "100%",
      borderRadius: 2,
    },
    strengthText: {
      fontSize: 12,
      marginTop: 4,
      fontWeight: "600",
    },
    termsContainer: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginVertical: 20,
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 4,
      borderWidth: 2,
      borderColor: theme.border,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 10,
      marginTop: 2,
    },
    checkboxChecked: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    termsText: {
      flex: 1,
      fontSize: 14,
      color: theme.text,
      lineHeight: 20,
    },
    termsLink: {
      color: theme.primary,
      fontWeight: "600",
    },
    registerButton: {
      flexDirection: "row",
      backgroundColor: theme.primary,
      height: 54,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 20,
      elevation: 3,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
    },
    registerButtonDisabled: {
      backgroundColor: theme.textLight,
      elevation: 0,
    },
    registerButtonText: {
      color: theme.white,
      fontSize: 17,
      fontWeight: "600",
    },
    buttonIcon: {
      marginLeft: 8,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: 20,
    },
    footerText: {
      fontSize: 15,
      color: theme.textSecondary,
    },
    loginText: {
      fontSize: 15,
      color: theme.primary,
      fontWeight: "600",
    },
  });

export default RegisterScreen;
