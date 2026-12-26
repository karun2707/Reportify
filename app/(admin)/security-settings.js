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

const SecuritySection = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const SecurityItem = ({ title, subtitle, value, onValueChange, type = 'switch', icon, inputType = 'text' }) => (
  <View style={styles.securityItem}>
    <View style={styles.securityInfo}>
      <View style={styles.securityIcon}>
        <Ionicons name={icon} size={20} color={COLORS.gray600} />
      </View>
      <View style={styles.securityText}>
        <Text style={styles.securityTitle}>{title}</Text>
        <Text style={styles.securitySubtitle}>{subtitle}</Text>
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
        style={styles.securityInput}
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

const AuditLogItem = ({ action, user, timestamp, severity }) => {
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return COLORS.danger;
      case 'high': return COLORS.warning;
      case 'medium': return COLORS.info;
      case 'low': return COLORS.success;
      default: return COLORS.gray600;
    }
  };

  return (
    <View style={styles.auditItem}>
      <View style={styles.auditInfo}>
        <Text style={styles.auditAction}>{action}</Text>
        <Text style={styles.auditUser}>{user}</Text>
      </View>
      <View style={styles.auditMeta}>
        <Text style={styles.auditTime}>{timestamp}</Text>
        <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(severity) + '20' }]}>
          <Text style={[styles.severityText, { color: getSeverityColor(severity) }]}>
            {severity.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default function SecuritySettingsScreen() {
  const [securitySettings, setSecuritySettings] = useState({
    // Authentication Settings
    twoFactorAuth: false,
    passwordComplexity: 'strong',
    sessionTimeout: '30 minutes',
    maxLoginAttempts: '5',
    lockoutDuration: '30 minutes',
    
    // Access Control
    ipWhitelist: false,
    allowedIps: '192.168.1.0/24',
    vpnRequired: false,
    deviceManagement: true,
    
    // Encryption Settings
    dataEncryption: true,
    fileEncryption: true,
    sslEnabled: true,
    tlsVersion: '1.3',
    
    // Monitoring Settings
    auditLogging: true,
    intrusionDetection: false,
    suspiciousActivityAlerts: true,
    securityScanning: true,
    
    // Compliance Settings
    gdprCompliance: true,
    hipaaCompliance: false,
    fismaCompliance: false,
    soc2Compliance: true,
    
    // Backup Settings
    backupEncryption: true,
    backupFrequency: 'daily',
    backupRetention: '30 days'
  });

  const [auditLogs] = useState([
    { id: '1', action: 'User login', user: 'john.doe@university.edu', timestamp: '2024-03-09 10:30:15', severity: 'low' },
    { id: '2', action: 'Failed login attempt', user: 'jane.smith@university.edu', timestamp: '2024-03-09 10:25:42', severity: 'medium' },
    { id: '3', action: 'Admin panel access', user: 'admin@university.edu', timestamp: '2024-03-09 09:45:30', severity: 'high' },
    { id: '4', action: 'System configuration changed', user: 'admin@university.edu', timestamp: '2024-03-09 08:15:20', severity: 'critical' },
    { id: '5', action: 'New user registered', user: 'student123@university.edu', timestamp: '2024-03-09 07:30:10', severity: 'low' }
  ]);

  const [activeTab, setActiveTab] = useState('authentication');

  const handleSettingChange = (setting, value) => {
    setSecuritySettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const handleResetToDefault = () => {
    Alert.alert(
      'Reset Security Settings',
      'Are you sure you want to reset all security settings to default? This could affect system security.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSecuritySettings({
              twoFactorAuth: false,
              passwordComplexity: 'strong',
              sessionTimeout: '30 minutes',
              maxLoginAttempts: '5',
              lockoutDuration: '30 minutes',
              ipWhitelist: false,
              allowedIps: '192.168.1.0/24',
              vpnRequired: false,
              deviceManagement: true,
              dataEncryption: true,
              fileEncryption: true,
              sslEnabled: true,
              tlsVersion: '1.3',
              auditLogging: true,
              intrusionDetection: false,
              suspiciousActivityAlerts: true,
              securityScanning: true,
              gdprCompliance: true,
              hipaaCompliance: false,
              fismaCompliance: false,
              soc2Compliance: true,
              backupEncryption: true,
              backupFrequency: 'daily',
              backupRetention: '30 days'
            });
          }
        }
      ]
    );
  };

  const handleSaveChanges = () => {
    Alert.alert(
      'Settings Saved',
      'Security settings have been updated successfully.',
      [{ text: 'OK' }]
    );
  };

  const handleRunSecurityScan = () => {
    Alert.alert(
      'Run Security Scan',
      'Start a comprehensive security scan? This may take several minutes.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run Scan',
          onPress: () => {
            Alert.alert(
              'Security Scan Started',
              'Running comprehensive security scan...',
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };

  const handleGenerateReport = () => {
    Alert.alert(
      'Generate Security Report',
      'Generate a comprehensive security report?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Generate',
          onPress: () => {
            Alert.alert(
              'Report Generated',
              'Security report has been generated and sent to your email.',
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };

  const renderAuthentication = () => (
    <View>
      <SecurityItem
        title="Two-Factor Authentication"
        subtitle="Require 2FA for all users"
        value={securitySettings.twoFactorAuth}
        onValueChange={(value) => handleSettingChange('twoFactorAuth', value)}
        icon="shield-checkmark"
      />
      
      <SecurityItem
        title="Password Complexity"
        subtitle="Minimum password strength requirement"
        value={securitySettings.passwordComplexity}
        onValueChange={() => {
          const options = ['basic', 'moderate', 'strong', 'very strong'];
          const currentIndex = options.indexOf(securitySettings.passwordComplexity);
          const nextIndex = (currentIndex + 1) % options.length;
          handleSettingChange('passwordComplexity', options[nextIndex]);
        }}
        type="dropdown"
        icon="lock-closed"
      />
      
      <SecurityItem
        title="Session Timeout"
        subtitle="Time before sessions expire"
        value={securitySettings.sessionTimeout}
        onValueChange={() => {
          const options = ['15 minutes', '30 minutes', '1 hour', '2 hours', '24 hours'];
          const currentIndex = options.indexOf(securitySettings.sessionTimeout);
          const nextIndex = (currentIndex + 1) % options.length;
          handleSettingChange('sessionTimeout', options[nextIndex]);
        }}
        type="dropdown"
        icon="time"
      />
      
      <SecurityItem
        title="Max Login Attempts"
        subtitle="Maximum failed attempts before lockout"
        value={securitySettings.maxLoginAttempts}
        onValueChange={(value) => handleSettingChange('maxLoginAttempts', value)}
        type="input"
        inputType="numeric"
        icon="alert-circle"
      />
      
      <SecurityItem
        title="Lockout Duration"
        subtitle="Duration of account lockout"
        value={securitySettings.lockoutDuration}
        onValueChange={() => {
          const options = ['15 minutes', '30 minutes', '1 hour', '24 hours', 'permanently'];
          const currentIndex = options.indexOf(securitySettings.lockoutDuration);
          const nextIndex = (currentIndex + 1) % options.length;
          handleSettingChange('lockoutDuration', options[nextIndex]);
        }}
        type="dropdown"
        icon="stopwatch"
      />
    </View>
  );

  const renderAccessControl = () => (
    <View>
      <SecurityItem
        title="IP Whitelist"
        subtitle="Restrict access to specific IP addresses"
        value={securitySettings.ipWhitelist}
        onValueChange={(value) => handleSettingChange('ipWhitelist', value)}
        icon="keypad"
      />
      
      <SecurityItem
        title="Allowed IPs"
        subtitle="Comma-separated list of allowed IPs"
        value={securitySettings.allowedIps}
        onValueChange={(value) => handleSettingChange('allowedIps', value)}
        type="input"
        icon="globe"
      />
      
      <SecurityItem
        title="VPN Required"
        subtitle="Require VPN for admin access"
        value={securitySettings.vpnRequired}
        onValueChange={(value) => handleSettingChange('vpnRequired', value)}
        icon="key"
      />
      
      <SecurityItem
        title="Device Management"
        subtitle="Track and manage user devices"
        value={securitySettings.deviceManagement}
        onValueChange={(value) => handleSettingChange('deviceManagement', value)}
        icon="phone-portrait"
      />
    </View>
  );

  const renderEncryption = () => (
    <View>
      <SecurityItem
        title="Data Encryption"
        subtitle="Encrypt sensitive data at rest"
        value={securitySettings.dataEncryption}
        onValueChange={(value) => handleSettingChange('dataEncryption', value)}
        icon="lock-closed"
      />
      
      <SecurityItem
        title="File Encryption"
        subtitle="Encrypt uploaded files"
        value={securitySettings.fileEncryption}
        onValueChange={(value) => handleSettingChange('fileEncryption', value)}
        icon="document-lock"
      />
      
      <SecurityItem
        title="SSL Enabled"
        subtitle="Force SSL for all connections"
        value={securitySettings.sslEnabled}
        onValueChange={(value) => handleSettingChange('sslEnabled', value)}
        icon="shield-checkmark"
      />
      
      <SecurityItem
        title="TLS Version"
        subtitle="Minimum TLS version to use"
        value={securitySettings.tlsVersion}
        onValueChange={() => {
          const options = ['1.0', '1.1', '1.2', '1.3'];
          const currentIndex = options.indexOf(securitySettings.tlsVersion);
          const nextIndex = (currentIndex + 1) % options.length;
          handleSettingChange('tlsVersion', options[nextIndex]);
        }}
        type="dropdown"
        icon="shield"
      />
    </View>
  );

  const renderMonitoring = () => (
    <View>
      <SecurityItem
        title="Audit Logging"
        subtitle="Log all security-related events"
        value={securitySettings.auditLogging}
        onValueChange={(value) => handleSettingChange('auditLogging', value)}
        icon="document-text"
      />
      
      <SecurityItem
        title="Intrusion Detection"
        subtitle="Monitor for unauthorized access attempts"
        value={securitySettings.intrusionDetection}
        onValueChange={(value) => handleSettingChange('intrusionDetection', value)}
        icon="bug"
      />
      
      <SecurityItem
        title="Suspicious Activity Alerts"
        subtitle="Send alerts for unusual activity"
        value={securitySettings.suspiciousActivityAlerts}
        onValueChange={(value) => handleSettingChange('suspiciousActivityAlerts', value)}
        icon="alert"
      />
      
      <SecurityItem
        title="Security Scanning"
        subtitle="Regular automated security scans"
        value={securitySettings.securityScanning}
        onValueChange={(value) => handleSettingChange('securityScanning', value)}
        icon="scan"
      />
    </View>
  );

  const renderCompliance = () => (
    <View>
      <SecurityItem
        title="GDPR Compliance"
        subtitle="Comply with EU data protection laws"
        value={securitySettings.gdprCompliance}
        onValueChange={(value) => handleSettingChange('gdprCompliance', value)}
        icon="reader"
      />
      
      <SecurityItem
        title="HIPAA Compliance"
        subtitle="Comply with healthcare privacy laws"
        value={securitySettings.hipaaCompliance}
        onValueChange={(value) => handleSettingChange('hipaaCompliance', value)}
        icon="medkit"
      />
      
      <SecurityItem
        title="FISMA Compliance"
        subtitle="Comply with federal information security standards"
        value={securitySettings.fismaCompliance}
        onValueChange={(value) => handleSettingChange('fismaCompliance', value)}
        icon="briefcase"
      />
      
      <SecurityItem
        title="SOC 2 Compliance"
        subtitle="Comply with service organization control standards"
        value={securitySettings.soc2Compliance}
        onValueChange={(value) => handleSettingChange('soc2Compliance', value)}
        icon="shield-checkmark"
      />
    </View>
  );

  const renderBackups = () => (
    <View>
      <SecurityItem
        title="Backup Encryption"
        subtitle="Encrypt backup files"
        value={securitySettings.backupEncryption}
        onValueChange={(value) => handleSettingChange('backupEncryption', value)}
        icon="save"
      />
      
      <SecurityItem
        title="Backup Frequency"
        subtitle="How often to run backups"
        value={securitySettings.backupFrequency}
        onValueChange={() => {
          const options = ['hourly', 'daily', 'weekly', 'monthly'];
          const currentIndex = options.indexOf(securitySettings.backupFrequency);
          const nextIndex = (currentIndex + 1) % options.length;
          handleSettingChange('backupFrequency', options[nextIndex]);
        }}
        type="dropdown"
        icon="timer"
      />
      
      <SecurityItem
        title="Backup Retention"
        subtitle="How long to keep backup files"
        value={securitySettings.backupRetention}
        onValueChange={() => {
          const options = ['7 days', '15 days', '30 days', '60 days', '90 days', '1 year'];
          const currentIndex = options.indexOf(securitySettings.backupRetention);
          const nextIndex = (currentIndex + 1) % options.length;
          handleSettingChange('backupRetention', options[nextIndex]);
        }}
        type="dropdown"
        icon="archive"
      />
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Security Settings</Text>
        <Text style={styles.headerSubtitle}>Configure system security and compliance</Text>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'authentication' && styles.activeTab]}
          onPress={() => setActiveTab('authentication')}
        >
          <Ionicons 
            name="key" 
            size={20} 
            color={activeTab === 'authentication' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'authentication' && styles.activeTabText]}>
            Auth
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'access' && styles.activeTab]}
          onPress={() => setActiveTab('access')}
        >
          <Ionicons 
            name="keypad" 
            size={20} 
            color={activeTab === 'access' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'access' && styles.activeTabText]}>
            Access
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'encryption' && styles.activeTab]}
          onPress={() => setActiveTab('encryption')}
        >
          <Ionicons 
            name="lock-closed" 
            size={20} 
            color={activeTab === 'encryption' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'encryption' && styles.activeTabText]}>
            Encrypt
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'monitoring' && styles.activeTab]}
          onPress={() => setActiveTab('monitoring')}
        >
          <Ionicons 
            name="eye" 
            size={20} 
            color={activeTab === 'monitoring' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'monitoring' && styles.activeTabText]}>
            Monitor
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'compliance' && styles.activeTab]}
          onPress={() => setActiveTab('compliance')}
        >
          <Ionicons 
            name="reader" 
            size={20} 
            color={activeTab === 'compliance' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'compliance' && styles.activeTabText]}>
            Compliance
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'backups' && styles.activeTab]}
          onPress={() => setActiveTab('backups')}
        >
          <Ionicons 
            name="save" 
            size={20} 
            color={activeTab === 'backups' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'backups' && styles.activeTabText]}>
            Backups
          </Text>
        </TouchableOpacity>
      </View>
      
      <SecuritySection title="Security Settings">
        {activeTab === 'authentication' && renderAuthentication()}
        {activeTab === 'access' && renderAccessControl()}
        {activeTab === 'encryption' && renderEncryption()}
        {activeTab === 'monitoring' && renderMonitoring()}
        {activeTab === 'compliance' && renderCompliance()}
        {activeTab === 'backups' && renderBackups()}
      </SecuritySection>
      
      <SecuritySection title="Recent Security Events">
        {auditLogs.map(log => (
          <AuditLogItem 
            key={log.id}
            action={log.action}
            user={log.user}
            timestamp={log.timestamp}
            severity={log.severity}
          />
        ))}
      </SecuritySection>
      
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
      
      <View style={styles.securityTools}>
        <Text style={styles.toolsTitle}>Security Tools</Text>
        
        <View style={styles.toolButtons}>
          <TouchableOpacity style={styles.toolButton} onPress={handleRunSecurityScan}>
            <Ionicons name="scan" size={20} color={COLORS.white} />
            <Text style={styles.toolButtonText}>Run Security Scan</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.toolButton} onPress={handleGenerateReport}>
            <Ionicons name="document-text" size={20} color={COLORS.white} />
            <Text style={styles.toolButtonText}>Security Report</Text>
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
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    marginLeft: 6,
    fontSize: 12,
    color: COLORS.gray600,
  },
  activeTabText: {
    color: COLORS.white,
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
  securityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  securityIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  securityText: {
    flex: 1,
  },
  securityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  securitySubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
    marginTop: 2,
  },
  securityInput: {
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
  auditItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  auditInfo: {},
  auditAction: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  auditUser: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  auditMeta: {
    alignItems: 'flex-end',
  },
  auditTime: {
    fontSize: 12,
    color: COLORS.gray500,
    marginBottom: 4,
  },
  severityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  severityText: {
    fontSize: 10,
    fontWeight: '600',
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
  securityTools: {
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
  toolsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 15,
  },
  toolButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  toolButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    flex: 0.48,
  },
  toolButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
});