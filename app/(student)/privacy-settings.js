import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

const COLORS = {
  primary: '#2196F3',
  secondary: '#FF9800',
  success: '#4CAF50',
  danger: '#F44336',
  warning: '#FFC107',
  info: '#03A9F4',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',
  white: '#FFFFFF',
  black: '#000000',
};

const SettingItem = ({ title, subtitle, value, onValueChange, type = 'switch', icon }) => (
  <View style={styles.settingItem}>
    <View style={styles.settingInfo}>
      <View style={styles.settingIcon}>
        <Ionicons name={icon} size={20} color={COLORS.gray600} />
      </View>
      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
    </View>
    
    {type === 'switch' ? (
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.gray400, true: COLORS.primary }}
        thumbColor={value ? COLORS.white : COLORS.white}
      />
    ) : (
      <TouchableOpacity 
        style={styles.dropdownButton}
        onPress={onValueChange}
      >
        <Text style={styles.dropdownText}>{value}</Text>
        <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
      </TouchableOpacity>
    )}
  </View>
);

export default function PrivacySettingsScreen() {
  const [settings, setSettings] = useState({
    // Profile Privacy
    profileVisible: true,
    showEmail: false,
    showPhone: false,
    showAddress: false,
    
    // Academic Privacy
    gradeVisibility: 'private',
    attendanceVisibility: 'private',
    courseVisibility: 'public',
    
    // Communication Privacy
    allowMessages: true,
    allowCalls: false,
    allowVideoCalls: false,
    
    // Data Sharing
    shareWithInstructors: true,
    shareWithPeers: false,
    allowAnalytics: true,
    
    // Social Features
    appearInDirectory: true,
    allowConnections: true,
    showOnlineStatus: true,
    
    // Notifications
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false
  });

  const handleSettingChange = (setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handlePrivacyLevelChange = (setting) => {
    const levels = ['private', 'friends', 'public'];
    const currentIndex = levels.indexOf(settings[setting]);
    const nextIndex = (currentIndex + 1) % levels.length;
    handleSettingChange(setting, levels[nextIndex]);
  };

  const handleResetToDefault = () => {
    Alert.alert(
      'Reset Privacy Settings',
      'Are you sure you want to reset all privacy settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSettings({
              profileVisible: true,
              showEmail: false,
              showPhone: false,
              showAddress: false,
              gradeVisibility: 'private',
              attendanceVisibility: 'private',
              courseVisibility: 'public',
              allowMessages: true,
              allowCalls: false,
              allowVideoCalls: false,
              shareWithInstructors: true,
              shareWithPeers: false,
              allowAnalytics: true,
              appearInDirectory: true,
              allowConnections: true,
              showOnlineStatus: true,
              emailNotifications: true,
              pushNotifications: true,
              smsNotifications: false
            });
          }
        }
      ]
    );
  };

  const handleSaveChanges = () => {
    Alert.alert(
      'Settings Saved',
      'Your privacy settings have been updated successfully.',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Account Deletion',
              'Account deletion is not implemented in this demo version.',
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Privacy Settings</Text>
        <Text style={styles.headerSubtitle}>Control your privacy and data sharing</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile Privacy</Text>
        
        <SettingItem
          title="Profile Visibility"
          subtitle="Who can see your profile information"
          value={settings.profileVisible}
          onValueChange={(value) => handleSettingChange('profileVisible', value)}
          icon="eye"
        />
        
        <SettingItem
          title="Show Email Address"
          subtitle="Display your email in your profile"
          value={settings.showEmail}
          onValueChange={(value) => handleSettingChange('showEmail', value)}
          icon="mail"
        />
        
        <SettingItem
          title="Show Phone Number"
          subtitle="Display your phone number in your profile"
          value={settings.showPhone}
          onValueChange={(value) => handleSettingChange('showPhone', value)}
          icon="call"
        />
        
        <SettingItem
          title="Show Address"
          subtitle="Display your address in your profile"
          value={settings.showAddress}
          onValueChange={(value) => handleSettingChange('showAddress', value)}
          icon="location"
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Academic Privacy</Text>
        
        <SettingItem
          title="Grade Visibility"
          subtitle="Who can see your grades"
          value={settings.gradeVisibility}
          onValueChange={() => handlePrivacyLevelChange('gradeVisibility')}
          type="dropdown"
          icon="star"
        />
        
        <SettingItem
          title="Attendance Visibility"
          subtitle="Who can see your attendance records"
          value={settings.attendanceVisibility}
          onValueChange={() => handlePrivacyLevelChange('attendanceVisibility')}
          type="dropdown"
          icon="checkmark-circle"
        />
        
        <SettingItem
          title="Course Enrollment"
          subtitle="Who can see your enrolled courses"
          value={settings.courseVisibility}
          onValueChange={() => handlePrivacyLevelChange('courseVisibility')}
          type="dropdown"
          icon="book"
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Communication Privacy</Text>
        
        <SettingItem
          title="Allow Messages"
          subtitle="Receive messages from other users"
          value={settings.allowMessages}
          onValueChange={(value) => handleSettingChange('allowMessages', value)}
          icon="chatbubble"
        />
        
        <SettingItem
          title="Allow Voice Calls"
          subtitle="Receive voice calls from other users"
          value={settings.allowCalls}
          onValueChange={(value) => handleSettingChange('allowCalls', value)}
          icon="call"
        />
        
        <SettingItem
          title="Allow Video Calls"
          subtitle="Receive video calls from other users"
          value={settings.allowVideoCalls}
          onValueChange={(value) => handleSettingChange('allowVideoCalls', value)}
          icon="videocam"
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Sharing</Text>
        
        <SettingItem
          title="Share with Instructors"
          subtitle="Allow instructors to access your data"
          value={settings.shareWithInstructors}
          onValueChange={(value) => handleSettingChange('shareWithInstructors', value)}
          icon="school"
        />
        
        <SettingItem
          title="Share with Peers"
          subtitle="Allow classmates to access some data"
          value={settings.shareWithPeers}
          onValueChange={(value) => handleSettingChange('shareWithPeers', value)}
          icon="people"
        />
        
        <SettingItem
          title="Allow Analytics"
          subtitle="Help improve the platform with usage data"
          value={settings.allowAnalytics}
          onValueChange={(value) => handleSettingChange('allowAnalytics', value)}
          icon="analytics"
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Social Features</Text>
        
        <SettingItem
          title="Appear in Directory"
          subtitle="Show in the student directory"
          value={settings.appearInDirectory}
          onValueChange={(value) => handleSettingChange('appearInDirectory', value)}
          icon="list"
        />
        
        <SettingItem
          title="Allow Connections"
          subtitle="Accept connection requests from peers"
          value={settings.allowConnections}
          onValueChange={(value) => handleSettingChange('allowConnections', value)}
          icon="person-add"
        />
        
        <SettingItem
          title="Show Online Status"
          subtitle="Display when you're online"
          value={settings.showOnlineStatus}
          onValueChange={(value) => handleSettingChange('showOnlineStatus', value)}
          icon="radio-button-on"
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        
        <SettingItem
          title="Email Notifications"
          subtitle="Receive emails about important updates"
          value={settings.emailNotifications}
          onValueChange={(value) => handleSettingChange('emailNotifications', value)}
          icon="mail"
        />
        
        <SettingItem
          title="Push Notifications"
          subtitle="Receive app notifications"
          value={settings.pushNotifications}
          onValueChange={(value) => handleSettingChange('pushNotifications', value)}
          icon="notifications"
        />
        
        <SettingItem
          title="SMS Notifications"
          subtitle="Receive text message notifications"
          value={settings.smsNotifications}
          onValueChange={(value) => handleSettingChange('smsNotifications', value)}
          icon="text"
        />
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.resetButton} onPress={handleResetToDefault}>
          <Ionicons name="refresh" size={20} color={COLORS.danger} />
          <Text style={styles.resetButtonText}>Reset to Default</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveChanges}>
          <Ionicons name="save" size={20} color={COLORS.white} />
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.dangerZone}>
        <Text style={styles.dangerTitle}>Danger Zone</Text>
        <Text style={styles.dangerSubtitle}>Irreversible actions</Text>
        
        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Ionicons name="trash" size={20} color={COLORS.white} />
          <Text style={styles.deleteButtonText}>Delete Account</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray100,
  },
  header: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  section: {
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 15,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  settingItemLast: {
    borderBottomWidth: 0,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  settingSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
    marginTop: 2,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  dropdownText: {
    fontSize: 14,
    color: COLORS.gray700,
    marginRight: 6,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  resetButtonText: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  dangerZone: {
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginBottom: 5,
  },
  dangerSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 15,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignSelf: 'flex-start',
  },
  deleteButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});