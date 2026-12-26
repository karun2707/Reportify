import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useData } from '../context/DataContext';
import { notificationService } from '../services/notificationService';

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

const NotificationSettingsScreen = () => {
  const { } = useData();
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [preferences, setPreferences] = useState({
    assignment: true,
    grade: true,
    attendance: true,
    announcement: true,
    message: true,
    other: true,
  });

  useEffect(() => {
    loadNotificationSettings();
  }, []);

  const loadNotificationSettings = async () => {
    try {
      // Check if notifications are enabled
      const enabled = await notificationService.areNotificationsEnabled();
      setPermissionsGranted(enabled);
      
      // Load notification preferences
      const prefs = await notificationService.getNotificationPreferences();
      setPreferences(prefs);
    } catch (error) {
      console.warn('Error loading notification settings:', error);
    }
  };

  const requestNotificationPermissions = async () => {
    try {
      const granted = await notificationService.requestNotificationPermissions();
      setPermissionsGranted(granted);
      
      if (granted) {
        Alert.alert('Success', 'Notification permissions granted successfully!');
      } else {
        Alert.alert('Permission Denied', 'Please enable notifications in your device settings.');
      }
    } catch (error) {
      console.warn('Error requesting notification permissions:', error);
      Alert.alert('Error', 'Failed to request notification permissions.');
    }
  };

  const updatePreference = async (type, value) => {
    try {
      const updatedPreferences = {
        ...preferences,
        [type]: value,
      };
      
      setPreferences(updatedPreferences);
      await notificationService.setNotificationPreferences(updatedPreferences);
      
      // Show confirmation
      const typeName = type.charAt(0).toUpperCase() + type.slice(1);
      Alert.alert('Success', `${typeName} notifications ${value ? 'enabled' : 'disabled'}`);
    } catch (error) {
      console.warn('Error updating notification preferences:', error);
      Alert.alert('Error', 'Failed to update notification preferences.');
      
      // Revert the change
      setPreferences(prev => ({
        ...prev,
        [type]: !value,
      }));
    }
  };

  const testNotification = async () => {
    try {
      const result = await notificationService.showImmediateNotification(
        'Test Notification',
        'This is a test notification from Reportify!'
      );
      
      if (result) {
        Alert.alert('Success', 'Test notification sent successfully!');
      } else {
        Alert.alert('Error', 'Failed to send test notification.');
      }
    } catch (error) {
      console.warn('Error sending test notification:', error);
      Alert.alert('Error', 'Failed to send test notification.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Notification Settings',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Permissions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Permissions</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Enable Notifications</Text>
              <Text style={styles.settingDescription}>
                {permissionsGranted 
                  ? 'Notifications are enabled' 
                  : 'Enable to receive push notifications'}
              </Text>
            </View>
            <Switch
              value={permissionsGranted}
              onValueChange={requestNotificationPermissions}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={permissionsGranted ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              When enabled, you'll receive push notifications for important updates and alerts.
            </Text>
          </View>
        </View>

        {/* Notification Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification Types</Text>
          <Text style={styles.sectionSubtitle}>
            Choose which types of notifications you want to receive
          </Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Assignment Notifications</Text>
              <Text style={styles.settingDescription}>
                New assignments and deadlines
              </Text>
            </View>
            <Switch
              value={preferences.assignment}
              onValueChange={(value) => updatePreference('assignment', value)}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={preferences.assignment ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Grade Updates</Text>
              <Text style={styles.settingDescription}>
                Grade changes and results
              </Text>
            </View>
            <Switch
              value={preferences.grade}
              onValueChange={(value) => updatePreference('grade', value)}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={preferences.grade ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Attendance Alerts</Text>
              <Text style={styles.settingDescription}>
                Attendance warnings and updates
              </Text>
            </View>
            <Switch
              value={preferences.attendance}
              onValueChange={(value) => updatePreference('attendance', value)}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={preferences.attendance ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Announcements</Text>
              <Text style={styles.settingDescription}>
                Course and system announcements
              </Text>
            </View>
            <Switch
              value={preferences.announcement}
              onValueChange={(value) => updatePreference('announcement', value)}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={preferences.announcement ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Messages</Text>
              <Text style={styles.settingDescription}>
                New messages from students or colleagues
              </Text>
            </View>
            <Switch
              value={preferences.message}
              onValueChange={(value) => updatePreference('message', value)}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={preferences.message ? COLORS.green600 : COLORS.gray400}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingText}>Other Notifications</Text>
              <Text style={styles.settingDescription}>
                System updates and other alerts
              </Text>
            </View>
            <Switch
              value={preferences.other}
              onValueChange={(value) => updatePreference('other', value)}
              trackColor={{ false: COLORS.gray200, true: COLORS.green100 }}
              thumbColor={preferences.other ? COLORS.green600 : COLORS.gray400}
            />
          </View>
        </View>

        {/* Test Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Test Notifications</Text>
          
          <View style={styles.testButtonContainer}>
            <Text style={styles.testButton} onPress={testNotification}>
              Send Test Notification
            </Text>
          </View>
          
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Tap the button above to send a test notification to verify your settings.
            </Text>
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Notifications</Text>
          
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Notifications help you stay up-to-date with important academic activities. 
              You can customize which types of notifications you receive and when.
            </Text>
            <Text style={styles.infoText}>
              All notifications respect your privacy and only contain relevant academic information.
            </Text>
          </View>
        </View>
      </ScrollView>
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
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 16,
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
    flex: 1,
    marginRight: 12,
  },
  settingText: {
    fontSize: 16,
    color: COLORS.gray900,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  infoBox: {
    backgroundColor: COLORS.blue100,
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.gray900,
    lineHeight: 20,
    marginBottom: 8,
  },
  testButtonContainer: {
    alignItems: 'center',
  },
  testButton: {
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    textAlign: 'center',
    width: '100%',
  },
});

export default NotificationSettingsScreen;