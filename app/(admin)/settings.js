import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const SettingsPage = () => {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      sms: false,
    },
    privacy: {
      profilePublic: false,
      showEmail: false,
      showPhone: false,
    },
    accessibility: {
      highContrast: false,
      largeText: false,
      voiceOver: false,
    },
    security: {
      twoFactorAuth: false,
      autoLogout: true,
      sessionTimeout: 30,
    },
    theme: {
      darkMode: false,
      autoTheme: true,
    },
    system: {
      autoBackup: true,
      backupFrequency: 'daily',
      logRetention: 30,
    }
  });

  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('general');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    // Simulate API call to load settings
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  const updateSetting = (section, key, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    // Simulate API call to save settings
    setTimeout(() => {
      setLoading(false);
      Alert.alert('Success', 'Settings saved successfully');
    }, 1500);
  };

  const handleChangePassword = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters long');
      return;
    }

    // Simulate API call to change password
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowPasswordModal(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      Alert.alert('Success', 'Password changed successfully');
    }, 1500);
  };

  const resetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => {
            setSettings({
              notifications: {
                email: true,
                push: true,
                sms: false,
              },
              privacy: {
                profilePublic: false,
                showEmail: false,
                showPhone: false,
              },
              accessibility: {
                highContrast: false,
                largeText: false,
                voiceOver: false,
              },
              security: {
                twoFactorAuth: false,
                autoLogout: true,
                sessionTimeout: 30,
              },
              theme: {
                darkMode: false,
                autoTheme: true,
              },
              system: {
                autoBackup: true,
                backupFrequency: 'daily',
                logRetention: 30,
              }
            });
            Alert.alert('Success', 'Settings reset to default');
          }
        }
      ]
    );
  };

  const SettingToggle = ({ title, subtitle, value, onValueChange }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        thumbColor={COLORS.white}
        trackColor={{ false: COLORS.gray400, true: COLORS.primary }}
      />
    </View>
  );

  const SettingSelect = ({ title, subtitle, value, options, onChange }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      <View style={styles.selectContainer}>
        <Text style={styles.selectValue}>{value}</Text>
        <Ionicons name="chevron-down" size={20} color={COLORS.gray600} />
      </View>
    </View>
  );

  const SettingInput = ({ title, subtitle, value, onChangeText, keyboardType = 'default' }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading settings...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>System Settings</Text>
        <Text style={styles.headerSubtitle}>Configure system-wide settings and preferences</Text>
      </View>

      {/* Navigation Tabs */}
      <View style={styles.tabsContainer}>
        {[
          { key: 'general', label: 'General', icon: 'settings-outline' },
          { key: 'notifications', label: 'Notifications', icon: 'notifications-outline' },
          { key: 'privacy', label: 'Privacy', icon: 'lock-closed-outline' },
          { key: 'security', label: 'Security', icon: 'shield-checkmark-outline' },
          { key: 'system', label: 'System', icon: 'desktop-outline' },
          { key: 'accessibility', label: 'Accessibility', icon: 'accessibility-outline' }
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tabButton,
              activeSection === tab.key && styles.activeTabButton
            ]}
            onPress={() => setActiveSection(tab.key)}
          >
            <Ionicons 
              name={tab.icon} 
              size={16} 
              color={activeSection === tab.key ? COLORS.primary : COLORS.gray600} 
            />
            <Text style={[
              styles.tabText,
              activeSection === tab.key && styles.activeTabText
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Settings Content */}
      <ScrollView style={styles.settingsContainer} showsVerticalScrollIndicator={false}>
        {activeSection === 'general' && (
          <View>
            <Text style={styles.sectionTitle}>Theme Settings</Text>
            <SettingToggle
              title="Dark Mode"
              subtitle="Enable dark theme for the application"
              value={settings.theme.darkMode}
              onValueChange={(value) => updateSetting('theme', 'darkMode', value)}
            />
            <SettingToggle
              title="Auto Theme"
              subtitle="Automatically switch theme based on system settings"
              value={settings.theme.autoTheme}
              onValueChange={(value) => updateSetting('theme', 'autoTheme', value)}
            />

            <Text style={styles.sectionTitle}>Language & Region</Text>
            <SettingSelect
              title="Language"
              subtitle="Select the application language"
              value="English"
              options={['English', 'Spanish', 'French', 'German']}
              onChange={(value) => {}}
            />
            <SettingSelect
              title="Time Zone"
              subtitle="Select your time zone"
              value="UTC+05:30"
              options={['UTC-12:00', 'UTC-05:00', 'UTC+00:00', 'UTC+05:30', 'UTC+09:00']}
              onChange={(value) => {}}
            />
          </View>
        )}

        {activeSection === 'notifications' && (
          <View>
            <Text style={styles.sectionTitle}>Notification Preferences</Text>
            <SettingToggle
              title="Email Notifications"
              subtitle="Receive email notifications for important updates"
              value={settings.notifications.email}
              onValueChange={(value) => updateSetting('notifications', 'email', value)}
            />
            <SettingToggle
              title="Push Notifications"
              subtitle="Receive push notifications on your device"
              value={settings.notifications.push}
              onValueChange={(value) => updateSetting('notifications', 'push', value)}
            />
            <SettingToggle
              title="SMS Notifications"
              subtitle="Receive SMS notifications for urgent matters"
              value={settings.notifications.sms}
              onValueChange={(value) => updateSetting('notifications', 'sms', value)}
            />
            <SettingSelect
              title="Notification Frequency"
              subtitle="How often you receive notifications"
              value="Immediate"
              options={['Immediate', 'Daily Summary', 'Weekly Summary', 'Off']}
              onChange={(value) => {}}
            />
          </View>
        )}

        {activeSection === 'privacy' && (
          <View>
            <Text style={styles.sectionTitle}>Profile Privacy</Text>
            <SettingToggle
              title="Public Profile"
              subtitle="Allow other users to view your profile"
              value={settings.privacy.profilePublic}
              onValueChange={(value) => updateSetting('privacy', 'profilePublic', value)}
            />
            <SettingToggle
              title="Show Email Address"
              subtitle="Display your email address in your profile"
              value={settings.privacy.showEmail}
              onValueChange={(value) => updateSetting('privacy', 'showEmail', value)}
            />
            <SettingToggle
              title="Show Phone Number"
              subtitle="Display your phone number in your profile"
              value={settings.privacy.showPhone}
              onValueChange={(value) => updateSetting('privacy', 'showPhone', value)}
            />
            <SettingSelect
              title="Data Sharing"
              subtitle="Who can see your personal data"
              value="Admin Only"
              options={['Everyone', 'Admin Only', 'Teachers Only', 'Students Only']}
              onChange={(value) => {}}
            />
          </View>
        )}

        {activeSection === 'security' && (
          <View>
            <Text style={styles.sectionTitle}>Security Settings</Text>
            <SettingToggle
              title="Two-Factor Authentication"
              subtitle="Add an extra layer of security to your account"
              value={settings.security.twoFactorAuth}
              onValueChange={(value) => updateSetting('security', 'twoFactorAuth', value)}
            />
            <SettingToggle
              title="Auto Logout"
              subtitle="Automatically logout after period of inactivity"
              value={settings.security.autoLogout}
              onValueChange={(value) => updateSetting('security', 'autoLogout', value)}
            />
            <SettingSelect
              title="Session Timeout"
              subtitle="Minutes of inactivity before auto logout"
              value={`${settings.security.sessionTimeout} minutes`}
              options={['5 minutes', '15 minutes', '30 minutes', '1 hour', '2 hours']}
              onChange={(value) => {}}
            />
            <SettingInput
              title="Max Login Attempts"
              subtitle="Maximum failed login attempts before lockout"
              value="5"
              onChangeText={() => {}}
              keyboardType="numeric"
            />
          </View>
        )}

        {activeSection === 'system' && (
          <View>
            <Text style={styles.sectionTitle}>System Management</Text>
            <SettingToggle
              title="Auto Backup"
              subtitle="Automatically backup system data"
              value={settings.system.autoBackup}
              onValueChange={(value) => updateSetting('system', 'autoBackup', value)}
            />
            <SettingSelect
              title="Backup Frequency"
              subtitle="How often to backup system data"
              value={settings.system.backupFrequency}
              options={['hourly', 'daily', 'weekly', 'monthly']}
              onChange={(value) => updateSetting('system', 'backupFrequency', value)}
            />
            <SettingSelect
              title="Log Retention"
              subtitle="How long to keep system logs"
              value={`${settings.system.logRetention} days`}
              options={['7 days', '30 days', '90 days', '1 year', 'Forever']}
              onChange={(value) => {}}
            />
            <SettingInput
              title="Storage Limit"
              subtitle="Maximum storage space for uploads"
              value="10GB"
              onChangeText={() => {}}
              keyboardType="default"
            />
          </View>
        )}

        {activeSection === 'accessibility' && (
          <View>
            <Text style={styles.sectionTitle}>Accessibility Features</Text>
            <SettingToggle
              title="High Contrast Mode"
              subtitle="Increase contrast for better visibility"
              value={settings.accessibility.highContrast}
              onValueChange={(value) => updateSetting('accessibility', 'highContrast', value)}
            />
            <SettingToggle
              title="Large Text"
              subtitle="Increase text size throughout the app"
              value={settings.accessibility.largeText}
              onValueChange={(value) => updateSetting('accessibility', 'largeText', value)}
            />
            <SettingToggle
              title="Voice Over"
              subtitle="Enable screen reader for visually impaired users"
              value={settings.accessibility.voiceOver}
              onValueChange={(value) => updateSetting('accessibility', 'voiceOver', value)}
            />
            <SettingSelect
              title="Reading Level"
              subtitle="Adjust reading level for content"
              value="Standard"
              options={['Basic', 'Standard', 'Advanced']}
              onChange={(value) => {}}
            />
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.resetButton]}
          onPress={resetSettings}
        >
          <Ionicons name="refresh-outline" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Reset Settings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.saveButton]}
          onPress={handleSaveSettings}
        >
          <Ionicons name="save-outline" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Save Settings</Text>
        </TouchableOpacity>
      </View>

      {/* Change Password Modal */}
      <Modal
        visible={showPasswordModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Change Password</Text>
            <TouchableOpacity
              onPress={() => setShowPasswordModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.passwordForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Current Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter current password"
                secureTextEntry
                value={passwordData.currentPassword}
                onChangeText={(text) => setPasswordData({...passwordData, currentPassword: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>New Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter new password"
                secureTextEntry
                value={passwordData.newPassword}
                onChangeText={(text) => setPasswordData({...passwordData, newPassword: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirm New Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Confirm new password"
                secureTextEntry
                value={passwordData.confirmPassword}
                onChangeText={(text) => setPasswordData({...passwordData, confirmPassword: text})}
              />
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => setShowPasswordModal(false)}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.saveButton]}
                onPress={handleChangePassword}
              >
                <Text style={styles.actionButtonText}>Change Password</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  tabsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
    gap: 8,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    marginBottom: 8,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 4,
  },
  activeTabText: {
    color: 'white',
  },
  settingsContainer: {
    flex: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
    marginTop: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  selectContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectValue: {
    fontSize: 14,
    color: COLORS.text,
    marginRight: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    color: COLORS.text,
    width: 120,
    textAlign: 'right',
    backgroundColor: COLORS.white,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  resetButton: {
    backgroundColor: COLORS.red600,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  cancelButton: {
    backgroundColor: COLORS.gray500,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeButton: {
    padding: 8,
  },
  passwordForm: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: 16,
  },
});

export default SettingsPage;