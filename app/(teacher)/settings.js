import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import LanguageSelector from '../components/LanguageSelector';
import { useAuth } from '../context/AuthContext';
import { languages } from '../services/i18n';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  red600: '#dc2626',
};

const SettingsPage = () => {
  const router = useRouter();
  const { logout } = useAuth();
  const { t, i18n } = useTranslation();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [gradeAlerts, setGradeAlerts] = useState(true);
  const [attendanceAlerts, setAttendanceAlerts] = useState(true);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en');

  useEffect(() => {
    // Set current language from i18n
    setCurrentLanguage(i18n.language);
  }, [i18n.language]);

  const handleLogout = () => {
    Alert.alert(
      t('common.confirm'),
      t('auth.logout'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('auth.logout'),
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  const getCurrentLanguageName = () => {
    const lang = languages.find(l => l.code === currentLanguage);
    return lang ? lang.name : 'English';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: t('settings.settings'),
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.profile')}</Text>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() =>
              Alert.alert(
                t('settings.profile'),
                'Update your profile information',
                [
                  {
                    text: t('common.cancel'),
                    style: 'cancel',
                  },
                  {
                    text: t('common.edit'),
                    onPress: () => {
                      // In production, navigate to edit profile screen
                      Alert.alert('Edit Profile', 'Name: Dr. Rajesh Kumar\nDepartment: Computer Science\nEmail: rajesh.kumar@college.edu\n\nProfile editing coming soon!');
                    },
                  },
                ]
              )
            }>
            <View style={styles.settingLeft}>
              <Ionicons name="person-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.profile')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() =>
              Alert.alert(
                t('auth.resetPassword'),
                'Enter your current password and new password',
                [
                  { text: t('common.cancel'), style: 'cancel' },
                  {
                    text: t('common.update'),
                    onPress: () => {
                      Alert.alert(t('common.success'), t('auth.resetPassword'));
                    },
                  },
                ]
              )
            }>
            <View style={styles.settingLeft}>
              <Ionicons name="lock-closed-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('auth.resetPassword')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>
        </View>

        {/* Notification Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.notifications')}</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="mail-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.notifications.email')}</Text>
            </View>
            <Switch
              value={emailNotifications}
              onValueChange={setEmailNotifications}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={emailNotifications ? COLORS.green600 : COLORS.gray400}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.notifications.push')}</Text>
            </View>
            <Switch
              value={pushNotifications}
              onValueChange={setPushNotifications}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={pushNotifications ? COLORS.green600 : COLORS.gray400}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="create-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.notifications.gradeAlerts')}</Text>
            </View>
            <Switch
              value={gradeAlerts}
              onValueChange={setGradeAlerts}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={gradeAlerts ? COLORS.green600 : COLORS.gray400}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="alert-circle-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.notifications.attendanceAlerts')}</Text>
            </View>
            <Switch
              value={attendanceAlerts}
              onValueChange={setAttendanceAlerts}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={attendanceAlerts ? COLORS.green600 : COLORS.gray400}
            />
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.preferences')}</Text>

          <TouchableOpacity 
            style={styles.settingItem} 
            onPress={() => router.push('/(teacher)/offline-settings')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="cloud-offline-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.offline')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem} 
            onPress={() => router.push('/(teacher)/notification-settings')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="notifications-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.notifications')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem} 
            onPress={() => router.push('/(teacher)/accessibility-settings')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="accessibility-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.accessibility')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem} 
            onPress={() => router.push('/(teacher)/performance-dashboard')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="speedometer-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>Performance Dashboard</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem} 
            onPress={() => setShowLanguageSelector(true)}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="language-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.language')}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>{getCurrentLanguageName()}</Text>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Theme', 'Theme: Light')}>
            <View style={styles.settingLeft}>
              <Ionicons name="color-palette-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.theme')}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>Light</Text>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Data & Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.privacy')}</Text>

          <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Export Data', 'Export your data as CSV')}>
            <View style={styles.settingLeft}>
              <Ionicons name="download-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.exportData')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Privacy Policy', 'Privacy policy content')}>
            <View style={styles.settingLeft}>
              <Ionicons name="shield-checkmark-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.privacyPolicy')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Terms of Service', 'Terms of service content')}>
            <View style={styles.settingLeft}>
              <Ionicons name="document-text-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.terms')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.about')}</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.version')}</Text>
            </View>
            <Text style={styles.settingValue}>1.0.0</Text>
          </View>

          <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Help & Support', 'Contact support at support@reportify.com')}>
            <View style={styles.settingLeft}>
              <Ionicons name="help-circle-outline" size={24} color={COLORS.primary} />
              <Text style={styles.settingText}>{t('settings.help')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.red600} />
          <Text style={styles.logoutText}>{t('auth.logout')}</Text>
        </TouchableOpacity>

        {/* Version Info */}
        <Text style={styles.versionText}>Reportify Teacher Portal v1.0.0</Text>
        <Text style={styles.copyrightText}>© 2024 Reportify. All rights reserved.</Text>
      </ScrollView>

      <LanguageSelector 
        visible={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
        currentLanguage={currentLanguage}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
    paddingLeft: 4,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    color: COLORS.gray900,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.red600,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 16,
    marginBottom: 24,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.red600,
  },
  versionText: {
    fontSize: 14,
    color: COLORS.gray600,
    textAlign: 'center',
    marginBottom: 8,
  },
  copyrightText: {
    fontSize: 12,
    color: COLORS.gray400,
    textAlign: 'center',
  },
});

export default SettingsPage;