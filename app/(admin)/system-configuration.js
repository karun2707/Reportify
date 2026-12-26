import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';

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

const ConfigSection = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const ConfigItem = ({ title, subtitle, value, onValueChange, type = 'switch', icon, inputType = 'text' }) => (
  <View style={styles.configItem}>
    <View style={styles.configInfo}>
      <View style={styles.configIcon}>
        <Ionicons name={icon} size={20} color={COLORS.gray600} />
      </View>
      <View style={styles.configText}>
        <Text style={styles.configTitle}>{title}</Text>
        <Text style={styles.configSubtitle}>{subtitle}</Text>
      </View>
    </View>
    
    {type === 'switch' ? (
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.gray400, true: COLORS.primary }}
        thumbColor={value ? COLORS.white : COLORS.white}
      />
    ) : type === 'input' ? (
      <TextInput
        style={styles.configInput}
        value={value}
        onChangeText={onValueChange}
        keyboardType={inputType}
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

export default function SystemConfigurationScreen() {
  const [config, setConfig] = useState({
    // General Settings
    maintenanceMode: false,
    systemVersion: '2.1.4',
    autoBackup: true,
    backupFrequency: 'daily',
    logRetention: '30 days',
    
    // User Management
    allowRegistrations: true,
    requireVerification: true,
    passwordPolicy: 'strong',
    sessionTimeout: '30 minutes',
    
    // Security Settings
    twoFactorAuth: false,
    ipWhitelist: false,
    failedLoginAttempts: '5',
    captchaRequired: true,
    
    // Email Settings
    smtpServer: 'smtp.example.com',
    smtpPort: '587',
    emailFrom: 'noreply@example.com',
    enableSmtp: true,
    
    // Database Settings
    dbHost: 'localhost',
    dbName: 'reportify_db',
    dbPort: '5432',
    dbConnectionPool: '10',
    
    // Performance Settings
    cacheEnabled: true,
    cacheDuration: '300 seconds',
    compressionEnabled: true,
    maxUploadSize: '10 MB',
    
    // Notification Settings
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    notificationQueue: true,
    
    // Integration Settings
    apiRateLimit: '1000/hour',
    enableApi: true,
    corsOrigin: '*',
    webhookUrl: '',
    
    // Theme Settings
    theme: 'light',
    logoUrl: 'https://example.com/logo.png',
    primaryColor: '#2196F3',
    accentColor: '#FF9800'
  });

  const handleConfigChange = (setting, value) => {
    setConfig(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handleResetToDefault = () => {
    Alert.alert(
      'Reset System Configuration',
      'Are you sure you want to reset all system settings to default? This will affect the entire platform.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setConfig({
              maintenanceMode: false,
              systemVersion: '2.1.4',
              autoBackup: true,
              backupFrequency: 'daily',
              logRetention: '30 days',
              allowRegistrations: true,
              requireVerification: true,
              passwordPolicy: 'strong',
              sessionTimeout: '30 minutes',
              twoFactorAuth: false,
              ipWhitelist: false,
              failedLoginAttempts: '5',
              captchaRequired: true,
              smtpServer: 'smtp.example.com',
              smtpPort: '587',
              emailFrom: 'noreply@example.com',
              enableSmtp: true,
              dbHost: 'localhost',
              dbName: 'reportify_db',
              dbPort: '5432',
              dbConnectionPool: '10',
              cacheEnabled: true,
              cacheDuration: '300 seconds',
              compressionEnabled: true,
              maxUploadSize: '10 MB',
              emailNotifications: true,
              pushNotifications: true,
              smsNotifications: false,
              notificationQueue: true,
              apiRateLimit: '1000/hour',
              enableApi: true,
              corsOrigin: '*',
              webhookUrl: '',
              theme: 'light',
              logoUrl: 'https://example.com/logo.png',
              primaryColor: '#2196F3',
              accentColor: '#FF9800'
            });
          }
        }
      ]
    );
  };

  const handleSaveChanges = () => {
    Alert.alert(
      'Settings Saved',
      'System configuration has been updated successfully.',
      [{ text: 'OK' }]
    );
  };

  const handleRestartServices = () => {
    Alert.alert(
      'Restart Services',
      'Are you sure you want to restart all system services? This will temporarily interrupt service.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Service Restart',
              'Services are restarting. Please wait...',
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };

  const handleDatabaseMaintenance = () => {
    Alert.alert(
      'Database Maintenance',
      'Perform database maintenance tasks? This may take several minutes.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run Maintenance',
          onPress: () => {
            Alert.alert(
              'Maintenance Started',
              'Database maintenance is in progress...',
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
        <Text style={styles.headerTitle}>System Configuration</Text>
        <Text style={styles.headerSubtitle}>Manage system-wide settings and configuration</Text>
      </View>
      
      <ConfigSection title="General Settings">
        <ConfigItem
          title="Maintenance Mode"
          subtitle="Put system in maintenance mode for updates"
          value={config.maintenanceMode}
          onValueChange={(value) => handleConfigChange('maintenanceMode', value)}
          icon="construct"
        />
        
        <ConfigItem
          title="System Version"
          subtitle="Current system version"
          value={config.systemVersion}
          onValueChange={(value) => handleConfigChange('systemVersion', value)}
          type="input"
          icon="information-circle"
        />
        
        <ConfigItem
          title="Auto Backup"
          subtitle="Enable automatic system backups"
          value={config.autoBackup}
          onValueChange={(value) => handleConfigChange('autoBackup', value)}
          icon="save"
        />
        
        <ConfigItem
          title="Backup Frequency"
          subtitle="How often to run backups"
          value={config.backupFrequency}
          onValueChange={() => {
            const options = ['hourly', 'daily', 'weekly', 'monthly'];
            const currentIndex = options.indexOf(config.backupFrequency);
            const nextIndex = (currentIndex + 1) % options.length;
            handleConfigChange('backupFrequency', options[nextIndex]);
          }}
          type="dropdown"
          icon="timer"
        />
        
        <ConfigItem
          title="Log Retention"
          subtitle="How long to keep system logs"
          value={config.logRetention}
          onValueChange={() => {
            const options = ['7 days', '15 days', '30 days', '60 days', '90 days'];
            const currentIndex = options.indexOf(config.logRetention);
            const nextIndex = (currentIndex + 1) % options.length;
            handleConfigChange('logRetention', options[nextIndex]);
          }}
          type="dropdown"
          icon="document-text"
        />
      </ConfigSection>
      
      <ConfigSection title="User Management">
        <ConfigItem
          title="Allow Registrations"
          subtitle="Allow new user registrations"
          value={config.allowRegistrations}
          onValueChange={(value) => handleConfigChange('allowRegistrations', value)}
          icon="person-add"
        />
        
        <ConfigItem
          title="Require Verification"
          subtitle="Require email verification for new accounts"
          value={config.requireVerification}
          onValueChange={(value) => handleConfigChange('requireVerification', value)}
          icon="checkmark-circle"
        />
        
        <ConfigItem
          title="Password Policy"
          subtitle="Strength requirement for passwords"
          value={config.passwordPolicy}
          onValueChange={() => {
            const options = ['basic', 'moderate', 'strong', 'very strong'];
            const currentIndex = options.indexOf(config.passwordPolicy);
            const nextIndex = (currentIndex + 1) % options.length;
            handleConfigChange('passwordPolicy', options[nextIndex]);
          }}
          type="dropdown"
          icon="lock-closed"
        />
        
        <ConfigItem
          title="Session Timeout"
          subtitle="Time before sessions expire"
          value={config.sessionTimeout}
          onValueChange={() => {
            const options = ['15 minutes', '30 minutes', '1 hour', '2 hours', '24 hours'];
            const currentIndex = options.indexOf(config.sessionTimeout);
            const nextIndex = (currentIndex + 1) % options.length;
            handleConfigChange('sessionTimeout', options[nextIndex]);
          }}
          type="dropdown"
          icon="time"
        />
      </ConfigSection>
      
      <ConfigSection title="Security Settings">
        <ConfigItem
          title="Two-Factor Authentication"
          subtitle="Require 2FA for all users"
          value={config.twoFactorAuth}
          onValueChange={(value) => handleConfigChange('twoFactorAuth', value)}
          icon="shield-checkmark"
        />
        
        <ConfigItem
          title="IP Whitelist"
          subtitle="Restrict access to specific IPs"
          value={config.ipWhitelist}
          onValueChange={(value) => handleConfigChange('ipWhitelist', value)}
          icon="keypad"
        />
        
        <ConfigItem
          title="Failed Login Attempts"
          subtitle="Max attempts before lockout"
          value={config.failedLoginAttempts}
          onValueChange={(value) => handleConfigChange('failedLoginAttempts', value)}
          type="input"
          inputType="numeric"
          icon="alert-circle"
        />
        
        <ConfigItem
          title="CAPTCHA Protection"
          subtitle="Require CAPTCHA for forms"
          value={config.captchaRequired}
          onValueChange={(value) => handleConfigChange('captchaRequired', value)}
          icon="finger-print"
        />
      </ConfigSection>
      
      <ConfigSection title="Email Settings">
        <ConfigItem
          title="SMTP Server"
          subtitle="Email server address"
          value={config.smtpServer}
          onValueChange={(value) => handleConfigChange('smtpServer', value)}
          type="input"
          icon="mail"
        />
        
        <ConfigItem
          title="SMTP Port"
          subtitle="Email server port"
          value={config.smtpPort}
          onValueChange={(value) => handleConfigChange('smtpPort', value)}
          type="input"
          inputType="numeric"
          icon="cellular"
        />
        
        <ConfigItem
          title="From Email"
          subtitle="Sender email address"
          value={config.emailFrom}
          onValueChange={(value) => handleConfigChange('emailFrom', value)}
          type="input"
          icon="at"
        />
        
        <ConfigItem
          title="Enable SMTP"
          subtitle="Enable email sending"
          value={config.enableSmtp}
          onValueChange={(value) => handleConfigChange('enableSmtp', value)}
          icon="power"
        />
      </ConfigSection>
      
      <ConfigSection title="Database Settings">
        <ConfigItem
          title="Database Host"
          subtitle="Database server address"
          value={config.dbHost}
          onValueChange={(value) => handleConfigChange('dbHost', value)}
          type="input"
          icon="server"
        />
        
        <ConfigItem
          title="Database Name"
          subtitle="Name of the database"
          value={config.dbName}
          onValueChange={(value) => handleConfigChange('dbName', value)}
          type="input"
          icon="cube"
        />
        
        <ConfigItem
          title="Database Port"
          subtitle="Database server port"
          value={config.dbPort}
          onValueChange={(value) => handleConfigChange('dbPort', value)}
          type="input"
          inputType="numeric"
          icon="cellular"
        />
        
        <ConfigItem
          title="Connection Pool"
          subtitle="Max concurrent connections"
          value={config.dbConnectionPool}
          onValueChange={(value) => handleConfigChange('dbConnectionPool', value)}
          type="input"
          inputType="numeric"
          icon="git-branch"
        />
      </ConfigSection>
      
      <ConfigSection title="Performance Settings">
        <ConfigItem
          title="Cache Enabled"
          subtitle="Enable system caching"
          value={config.cacheEnabled}
          onValueChange={(value) => handleConfigChange('cacheEnabled', value)}
          icon="flash"
        />
        
        <ConfigItem
          title="Cache Duration"
          subtitle="How long to cache data"
          value={config.cacheDuration}
          onValueChange={() => {
            const options = ['60 seconds', '300 seconds', '600 seconds', '1800 seconds', '3600 seconds'];
            const currentIndex = options.indexOf(config.cacheDuration);
            const nextIndex = (currentIndex + 1) % options.length;
            handleConfigChange('cacheDuration', options[nextIndex]);
          }}
          type="dropdown"
          icon="timer"
        />
        
        <ConfigItem
          title="Compression Enabled"
          subtitle="Enable response compression"
          value={config.compressionEnabled}
          onValueChange={(value) => handleConfigChange('compressionEnabled', value)}
          icon="compress"
        />
        
        <ConfigItem
          title="Max Upload Size"
          subtitle="Maximum file upload size"
          value={config.maxUploadSize}
          onValueChange={() => {
            const options = ['1 MB', '5 MB', '10 MB', '25 MB', '50 MB', '100 MB'];
            const currentIndex = options.indexOf(config.maxUploadSize);
            const nextIndex = (currentIndex + 1) % options.length;
            handleConfigChange('maxUploadSize', options[nextIndex]);
          }}
          type="dropdown"
          icon="cloud-upload"
        />
      </ConfigSection>
      
      <ConfigSection title="Notification Settings">
        <ConfigItem
          title="Email Notifications"
          subtitle="Send notifications via email"
          value={config.emailNotifications}
          onValueChange={(value) => handleConfigChange('emailNotifications', value)}
          icon="mail"
        />
        
        <ConfigItem
          title="Push Notifications"
          subtitle="Send push notifications"
          value={config.pushNotifications}
          onValueChange={(value) => handleConfigChange('pushNotifications', value)}
          icon="notifications"
        />
        
        <ConfigItem
          title="SMS Notifications"
          subtitle="Send SMS notifications"
          value={config.smsNotifications}
          onValueChange={(value) => handleConfigChange('smsNotifications', value)}
          icon="chatbubbles"
        />
        
        <ConfigItem
          title="Notification Queue"
          subtitle="Queue notifications for batch sending"
          value={config.notificationQueue}
          onValueChange={(value) => handleConfigChange('notificationQueue', value)}
          icon="list"
        />
      </ConfigSection>
      
      <ConfigSection title="Integration Settings">
        <ConfigItem
          title="API Rate Limit"
          subtitle="Requests per hour per client"
          value={config.apiRateLimit}
          onValueChange={() => {
            const options = ['100/hour', '500/hour', '1000/hour', '2000/hour', '5000/hour'];
            const currentIndex = options.indexOf(config.apiRateLimit);
            const nextIndex = (currentIndex + 1) % options.length;
            handleConfigChange('apiRateLimit', options[nextIndex]);
          }}
          type="dropdown"
          icon="speedometer"
        />
        
        <ConfigItem
          title="Enable API"
          subtitle="Allow external API access"
          value={config.enableApi}
          onValueChange={(value) => handleConfigChange('enableApi', value)}
          icon="code-slash"
        />
        
        <ConfigItem
          title="CORS Origin"
          subtitle="Allowed origins for API requests"
          value={config.corsOrigin}
          onValueChange={(value) => handleConfigChange('corsOrigin', value)}
          type="input"
          icon="earth"
        />
        
        <ConfigItem
          title="Webhook URL"
          subtitle="Endpoint for webhook notifications"
          value={config.webhookUrl}
          onValueChange={(value) => handleConfigChange('webhookUrl', value)}
          type="input"
          icon="link"
        />
      </ConfigSection>
      
      <ConfigSection title="Theme Settings">
        <ConfigItem
          title="Theme"
          subtitle="System theme"
          value={config.theme}
          onValueChange={() => {
            const options = ['light', 'dark', 'auto'];
            const currentIndex = options.indexOf(config.theme);
            const nextIndex = (currentIndex + 1) % options.length;
            handleConfigChange('theme', options[nextIndex]);
          }}
          type="dropdown"
          icon="color-palette"
        />
        
        <ConfigItem
          title="Logo URL"
          subtitle="URL for system logo"
          value={config.logoUrl}
          onValueChange={(value) => handleConfigChange('logoUrl', value)}
          type="input"
          icon="image"
        />
        
        <ConfigItem
          title="Primary Color"
          subtitle="Primary theme color"
          value={config.primaryColor}
          onValueChange={(value) => handleConfigChange('primaryColor', value)}
          type="input"
          icon="color-fill"
        />
        
        <ConfigItem
          title="Accent Color"
          subtitle="Accent theme color"
          value={config.accentColor}
          onValueChange={(value) => handleConfigChange('accentColor', value)}
          type="input"
          icon="color-fill"
        />
      </ConfigSection>
      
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
      
      <View style={styles.maintenanceSection}>
        <Text style={styles.maintenanceTitle}>System Maintenance</Text>
        <Text style={styles.maintenanceSubtitle}>Critical system operations</Text>
        
        <View style={styles.maintenanceButtons}>
          <TouchableOpacity style={styles.maintenanceButton} onPress={handleRestartServices}>
            <Ionicons name="reload" size={20} color={COLORS.white} />
            <Text style={styles.maintenanceButtonText}>Restart Services</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.maintenanceButton} onPress={handleDatabaseMaintenance}>
            <Ionicons name="database" size={20} color={COLORS.white} />
            <Text style={styles.maintenanceButtonText}>DB Maintenance</Text>
          </TouchableOpacity>
        </View>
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
  configItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  configInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  configIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  configText: {
    flex: 1,
  },
  configTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  configSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
    marginTop: 2,
  },
  configInput: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 6,
    padding: 8,
    fontSize: 14,
    color: COLORS.gray900,
    minWidth: 100,
    textAlign: 'right',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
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
  maintenanceSection: {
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
  maintenanceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginBottom: 5,
  },
  maintenanceSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 15,
  },
  maintenanceButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  maintenanceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    flex: 0.48,
  },
  maintenanceButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
});