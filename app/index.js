import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from './context/AuthContext';
import { authAPI } from './services/apiService';

// Seeded accounts (backend/seed.js) behind the one-tap demo buttons.
const DEMO_ACCOUNTS = {
  student: { email: 'john.student@example.com', password: 'password123' },
  teacher: { email: 'jane.teacher@example.com', password: 'password123' },
  admin: { email: 'admin@example.com', password: 'password123' },
};

const PORTAL_HOME = {
  student: '/(student)/dashboard',
  teacher: '/(teacher)/dashboard',
  admin: '/(admin)/dashboard',
};

// Colors from your Reportify branding
const COLORS = {
  primary: '#3BBFAD',        // Turquoise from logo
  primaryDark: '#2A9A8A',    // Darker turquoise
  secondary: '#1E3A8A',      // Navy from logo
  accent: '#FF6B35',         // Orange from logo
  lightGray: '#f9fafb',
  gray500: '#6b7280',
  gray400: '#9ca3af',
  gray200: '#e5e7eb',
  gray900: '#111827',
  white: '#fff',
};

const LoginScreen = () => {
  const router = useRouter();
  const { login } = useAuth();

  
  const [isPasswordVisible, setPasswordVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Signs in through POST /api/auth/login, stores the JWT (authAPI.login
  // keeps it for every later request) and routes to the user's portal.
  const signIn = async (loginEmail, loginPassword) => {
    setIsLoading(true);
    try {
      const user = await authAPI.login(loginEmail.trim(), loginPassword);

      if (user.twoFactorRequired) {
        Alert.alert(
          'Two-Factor Authentication',
          'This account has 2FA enabled, which the app does not support yet. Disable 2FA for this account or use another account.'
        );
        return;
      }

      login(user.role, user.id, user, user.token);
      router.replace(PORTAL_HOME[user.role] || '/');
    } catch (error) {
      const serverMessage = error.originalError?.data?.message;
      Alert.alert('Login Failed', serverMessage || error.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // One-tap demo logins use the seeded development accounts.
  const handleLogin = (role) => {
    const account = DEMO_ACCOUNTS[role];
    if (account) signIn(account.email, account.password);
  };

  const handleEmailLogin = () => {
    if (!email || !password) {
      Alert.alert('Missing Credentials', 'Please enter both email and password.');
      return;
    }
    signIn(email, password);
  };

  const handleForgotPassword = () => {
    router.push('/forgot-password');
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'student':
        return '#2563eb';
      case 'teacher':
        return '#f97316';
      case 'admin':
        return '#374151';
      default:
        return COLORS.gray500;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}>
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          accessibilityLabel="Login screen"
          accessible={true}>
          {/* --- Header / Logo Section --- */}
          <View style={styles.header}>
            <Image
              source={require('../assets/images/icon.png')}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Reportify logo"
            />
            <Text style={styles.title}>Reportify</Text>
            <Text style={styles.subtitle}>Smart Performance Insights</Text>
          </View>

          {/* --- Login Container --- */}
          <View style={styles.loginContainer}>
            <View style={styles.welcomeSection}>
              <Text style={styles.welcomeTitle} accessibilityRole="header">Welcome to Reportify!</Text>
              <Text style={styles.welcomeSubtitle}>
                Select your role to access your dashboard
              </Text>
            </View>

            {/* --- Role Selection Buttons --- */}
            <View style={styles.roleSelectionContainer}>
              <TouchableOpacity
                style={[styles.roleButton, styles.studentButton]}
                onPress={() => handleLogin('student')}
                disabled={isLoading}
                accessibilityLabel="Login as Student"
                accessibilityRole="button">
                <Ionicons name="school-outline" size={24} color="#fff" />
                <Text style={styles.roleButtonText}>Student</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleButton, styles.teacherButton]}
                onPress={() => handleLogin('teacher')}
                disabled={isLoading}
                accessibilityLabel="Login as Teacher"
                accessibilityRole="button">
                <Ionicons name="briefcase-outline" size={24} color="#fff" />
                <Text style={styles.roleButtonText}>Teacher</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleButton, styles.adminButton]}
                onPress={() => handleLogin('admin')}
                disabled={isLoading}
                accessibilityLabel="Login as Admin"
                accessibilityRole="button">
                <Ionicons name="shield-outline" size={24} color="#fff" />
                <Text style={styles.roleButtonText}>Admin</Text>
              </TouchableOpacity>
            </View>

            {/* --- Divider --- */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine}></View>
              <Text style={styles.dividerText}>OR CONTINUE WITH EMAIL</Text>
              <View style={styles.dividerLine}></View>
            </View>

            {/* --- Form Section --- */}
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={COLORS.gray400}
                  style={styles.icon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Email Address"
                  placeholderTextColor={COLORS.gray400}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  accessibilityLabel="Email address"
                  accessibilityHint="Enter your email address"
                />
              </View>

              <View style={styles.inputGroup}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={COLORS.gray400}
                  style={styles.icon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor={COLORS.gray400}
                  secureTextEntry={!isPasswordVisible}
                  value={password}
                  onChangeText={setPassword}
                  accessibilityLabel="Password"
                  accessibilityHint="Enter your password"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setPasswordVisible(!isPasswordVisible)}
                  accessibilityLabel={isPasswordVisible ? "Hide password" : "Show password"}
                  accessibilityRole="button">
                  <Ionicons
                    name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color={COLORS.gray400}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.forgotPasswordButton}
                onPress={handleForgotPassword}
                accessibilityLabel="Forgot password"
                accessibilityRole="link">
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={handleEmailLogin}
                disabled={isLoading}
                accessibilityLabel="Sign in button"
                accessibilityRole="button">
                <Text style={styles.buttonText}>{isLoading ? 'Signing In...' : 'Sign In'}</Text>
              </TouchableOpacity>

              <View style={styles.footerTextContainer}>
                <Text style={styles.footerText}>Don't have an account?</Text>
                <TouchableOpacity 
                  onPress={() => alert('Contact your administrator.')}
                  accessibilityLabel="Contact administrator"
                  accessibilityRole="link">
                  <Text style={[styles.footerText, styles.footerLink]}>
                    {' '}
                    Contact Admin
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <Text style={styles.copyright} accessibilityLabel="Copyright information">© 2024 Reportify. All rights reserved.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// --- Stylesheet translated from your HTML ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  header: {
    paddingTop: 64,
    paddingBottom: 32,
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.gray500,
  },
  loginContainer: {
    paddingHorizontal: 24,
    flex: 1,
  },
  welcomeSection: {
    textAlign: 'center',
    marginBottom: 32,
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: COLORS.gray500,
  },
  roleSelectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    gap: 8,
  },
  studentButton: {
    backgroundColor: '#2563eb',
  },
  teacherButton: {
    backgroundColor: '#f97316',
  },
  adminButton: {
    backgroundColor: '#374151',
  },
  roleButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.gray200,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 12,
    color: COLORS.gray500,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    position: 'relative',
    marginBottom: 16,
  },
  icon: {
    position: 'absolute',
    left: 16,
    top: 18,
    zIndex: 1,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 18,
    zIndex: 1,
  },
  input: {
    width: '100%',
    paddingVertical: 18,
    paddingLeft: 48,
    paddingRight: 48,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: 16,
    color: COLORS.gray900,
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  forgotPasswordText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  button: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  footerTextContainer: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  footerText: {
    color: COLORS.gray500,
    fontSize: 14,
  },
  footerLink: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  copyright: {
    padding: 32,
    textAlign: 'center',
    color: COLORS.gray400,
    fontSize: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default LoginScreen;