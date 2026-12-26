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

const IntegrationItem = ({ name, status, type, lastSync, frequency, onToggle, onSync, onConfigure }) => (
  <View style={styles.integrationItem}>
    <View style={styles.integrationInfo}>
      <View style={[styles.integrationIcon, { backgroundColor: status === 'active' ? COLORS.success + '20' : COLORS.danger + '20' }]}>
        <Ionicons 
          name={type === 'sis' ? 'people' : 
               type === 'lms' ? 'book' : 
               type === 'finance' ? 'card' : 
               type === 'hr' ? 'briefcase' : 'sync'} 
          size={20} 
          color={status === 'active' ? COLORS.success : COLORS.danger} 
        />
      </View>
      <View style={styles.integrationText}>
        <Text style={styles.integrationName}>{name}</Text>
        <Text style={styles.integrationType}>{type.toUpperCase()}</Text>
        <Text style={styles.integrationLastSync}>Last sync: {lastSync}</Text>
        <Text style={styles.integrationFrequency}>Freq: {frequency}</Text>
      </View>
    </View>
    <View style={styles.integrationActions}>
      <TouchableOpacity style={styles.configureButton} onPress={onConfigure}>
        <Ionicons name="cog" size={16} color={COLORS.white} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.syncButton} onPress={onSync}>
        <Ionicons name="sync" size={16} color={COLORS.white} />
      </TouchableOpacity>
      <Switch
        value={status === 'active'}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.gray400, true: COLORS.primary }}
        thumbColor={status === 'active' ? COLORS.white : COLORS.white}
      />
    </View>
  </View>
);

const SyncScheduleItem = ({ name, schedule, enabled, onToggle, onEdit }) => (
  <View style={styles.scheduleItem}>
    <View style={styles.scheduleInfo}>
      <Text style={styles.scheduleName}>{name}</Text>
      <Text style={styles.scheduleTime}>{schedule}</Text>
    </View>
    <View style={styles.scheduleActions}>
      <TouchableOpacity style={styles.editButton} onPress={onEdit}>
        <Ionicons name="create" size={16} color={COLORS.white} />
      </TouchableOpacity>
      <Switch
        value={enabled}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.gray400, true: COLORS.success }}
        thumbColor={enabled ? COLORS.white : COLORS.white}
      />
    </View>
  </View>
);

const SyncLogItem = ({ action, entity, status, timestamp }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return COLORS.success;
      case 'error': return COLORS.danger;
      case 'warning': return COLORS.warning;
      default: return COLORS.gray600;
    }
  };

  return (
    <View style={styles.logItem}>
      <View style={styles.logInfo}>
        <Text style={styles.logAction}>{action}</Text>
        <Text style={styles.logEntity}>{entity}</Text>
      </View>
      <View style={styles.logMeta}>
        <Text style={[styles.logStatus, { color: getStatusColor(status) }]}>{status.toUpperCase()}</Text>
        <Text style={styles.logTime}>{timestamp}</Text>
      </View>
    </View>
  );
};

export default function ThirdPartySyncScreen() {
  const [integrations, setIntegrations] = useState([
    { id: '1', name: 'Student Information System', status: 'active', type: 'sis', lastSync: '2 min ago', frequency: 'Real-time' },
    { id: '2', name: 'Learning Management System', status: 'active', type: 'lms', lastSync: '5 min ago', frequency: 'Every 15 min' },
    { id: '3', name: 'Finance System', status: 'inactive', type: 'finance', lastSync: '1 day ago', frequency: 'Daily' },
    { id: '4', name: 'HR System', status: 'error', type: 'hr', lastSync: '2 hours ago', frequency: 'Hourly' },
  ]);

  const [syncSchedules, setSyncSchedules] = useState([
    { id: '1', name: 'Student Data Sync', schedule: 'Every 15 min', enabled: true },
    { id: '2', name: 'Grade Sync', schedule: 'Every 30 min', enabled: true },
    { id: '3', name: 'Attendance Sync', schedule: 'Every 5 min', enabled: false },
    { id: '4', name: 'Finance Sync', schedule: 'Daily at 2 AM', enabled: true },
  ]);

  const [syncLogs, setSyncLogs] = useState([
    { id: '1', action: 'Sync Started', entity: 'Students', status: 'success', timestamp: '2024-03-09 10:30:15' },
    { id: '2', action: 'Sync Completed', entity: 'Grades', status: 'success', timestamp: '2024-03-09 10:30:18' },
    { id: '3', action: 'Sync Failed', entity: 'Attendance', status: 'error', timestamp: '2024-03-09 10:25:42' },
    { id: '4', action: 'Sync Started', entity: 'Courses', status: 'success', timestamp: '2024-03-09 10:15:30' },
    { id: '5', action: 'Sync Completed', entity: 'Enrollments', status: 'success', timestamp: '2024-03-09 10:15:33' },
  ]);

  const [activeTab, setActiveTab] = useState('integrations');

  const handleToggleIntegration = (integrationId) => {
    setIntegrations(integrations.map(integration => 
      integration.id === integrationId 
        ? { 
            ...integration, 
            status: integration.status === 'active' ? 'inactive' : 'active',
            lastSync: integration.status === 'active' ? integration.lastSync : 'Just activated'
          } 
        : integration
    ));
  };

  const handleManualSync = (integrationId) => {
    Alert.alert(
      'Manual Sync',
      'Are you sure you want to trigger a manual sync?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sync Now',
          onPress: () => {
            Alert.alert('Sync Started', 'Manual sync initiated...');
          }
        }
      ]
    );
  };

  const handleConfigureIntegration = (integrationId) => {
    Alert.alert(
      'Configure Integration',
      'Opening integration configuration...',
      [{ text: 'OK' }]
    );
  };

  const handleToggleSchedule = (scheduleId) => {
    setSyncSchedules(syncSchedules.map(schedule => 
      schedule.id === scheduleId 
        ? { ...schedule, enabled: !schedule.enabled } 
        : schedule
    ));
  };

  const handleEditSchedule = (scheduleId) => {
    Alert.alert(
      'Edit Schedule',
      'Opening schedule configuration...',
      [{ text: 'OK' }]
    );
  };

  const renderIntegrations = () => (
    <View>
      {integrations.map(integration => (
        <IntegrationItem
          key={integration.id}
          name={integration.name}
          status={integration.status}
          type={integration.type}
          lastSync={integration.lastSync}
          frequency={integration.frequency}
          onToggle={() => handleToggleIntegration(integration.id)}
          onSync={() => handleManualSync(integration.id)}
          onConfigure={() => handleConfigureIntegration(integration.id)}
        />
      ))}
    </View>
  );

  const renderSchedules = () => (
    <View>
      {syncSchedules.map(schedule => (
        <SyncScheduleItem
          key={schedule.id}
          name={schedule.name}
          schedule={schedule.schedule}
          enabled={schedule.enabled}
          onToggle={() => handleToggleSchedule(schedule.id)}
          onEdit={() => handleEditSchedule(schedule.id)}
        />
      ))}
    </View>
  );

  const renderLogs = () => (
    <View>
      {syncLogs.map(log => (
        <SyncLogItem
          key={log.id}
          action={log.action}
          entity={log.entity}
          status={log.status}
          timestamp={log.timestamp}
        />
      ))}
    </View>
  );

  const handleRunFullSync = () => {
    Alert.alert(
      'Run Full Sync',
      'This will sync all enabled integrations. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run Full Sync',
          onPress: () => {
            Alert.alert('Full Sync Started', 'Running full synchronization...');
          }
        }
      ]
    );
  };

  const handleImportData = () => {
    Alert.alert(
      'Import Data',
      'Import data from third-party systems?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          onPress: () => {
            Alert.alert('Import Started', 'Importing data from external systems...');
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Third-Party Sync</Text>
        <Text style={styles.headerSubtitle}>Manage integrations with external systems</Text>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'integrations' && styles.activeTab]}
          onPress={() => setActiveTab('integrations')}
        >
          <Ionicons 
            name="sync" 
            size={20} 
            color={activeTab === 'integrations' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'integrations' && styles.activeTabText]}>
            Integrations
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'schedules' && styles.activeTab]}
          onPress={() => setActiveTab('schedules')}
        >
          <Ionicons 
            name="timer" 
            size={20} 
            color={activeTab === 'schedules' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'schedules' && styles.activeTabText]}>
            Schedules
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'logs' && styles.activeTab]}
          onPress={() => setActiveTab('logs')}
        >
          <Ionicons 
            name="document-text" 
            size={20} 
            color={activeTab === 'logs' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'logs' && styles.activeTabText]}>
            Logs
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.section}>
        {activeTab === 'integrations' && renderIntegrations()}
        {activeTab === 'schedules' && renderSchedules()}
        {activeTab === 'logs' && renderLogs()}
      </View>
      
      <View style={styles.statusSection}>
        <Text style={styles.sectionTitle}>Sync Status</Text>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="sync" size={24} color={COLORS.success} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Sync Service</Text>
            <Text style={styles.statusValue}>Running</Text>
          </View>
        </View>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="people" size={24} color={COLORS.info} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Active Integrations</Text>
            <Text style={styles.statusValue}>{integrations.filter(i => i.status === 'active').length}/{integrations.length}</Text>
          </View>
        </View>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="calendar" size={24} color={COLORS.warning} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Scheduled Syncs</Text>
            <Text style={styles.statusValue}>{syncSchedules.filter(s => s.enabled).length}/{syncSchedules.length}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleRunFullSync}>
          <Ionicons name="sync" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>Run Full Sync</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.secondaryButton} onPress={handleImportData}>
          <Ionicons name="download" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>Import Data</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>Integration Tips</Text>
        <Text style={styles.helpText}>• Enable only necessary integrations to optimize performance</Text>
        <Text style={styles.helpText}>• Review sync logs regularly for errors</Text>
        <Text style={styles.helpText}>• Configure schedules to avoid peak hours</Text>
        <Text style={styles.helpText}>• Test integrations in staging before production</Text>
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
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    marginLeft: 8,
    fontSize: 14,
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
  integrationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  integrationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  integrationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  integrationText: {},
  integrationName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  integrationType: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  integrationLastSync: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  integrationFrequency: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  integrationActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  configureButton: {
    backgroundColor: COLORS.info,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  syncButton: {
    backgroundColor: COLORS.warning,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  scheduleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  scheduleInfo: {},
  scheduleName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  scheduleTime: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  scheduleActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: COLORS.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  logInfo: {},
  logAction: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  logEntity: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  logMeta: {
    alignItems: 'flex-end',
  },
  logStatus: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  logTime: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  statusSection: {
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
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  statusValue: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    flex: 0.45,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.info,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    flex: 0.45,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  helpSection: {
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
  helpTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 10,
  },
  helpText: {
    fontSize: 14,
    color: COLORS.gray700,
    marginBottom: 5,
  },
});