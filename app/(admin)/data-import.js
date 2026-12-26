import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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

const ImportSourceItem = ({ name, type, lastImport, status, onImport, onConfigure }) => (
  <View style={styles.sourceItem}>
    <View style={styles.sourceInfo}>
      <View style={[styles.sourceIcon, { backgroundColor: status === 'ready' ? COLORS.success + '20' : COLORS.warning + '20' }]}>
        <Ionicons 
          name={type === 'csv' ? 'document-text' : 
               type === 'excel' ? 'document' : 
               type === 'api' ? 'code' : 
               type === 'json' ? 'logo-json' : 'cloud'} 
          size={20} 
          color={status === 'ready' ? COLORS.success : COLORS.warning} 
        />
      </View>
      <View style={styles.sourceText}>
        <Text style={styles.sourceName}>{name}</Text>
        <Text style={styles.sourceType}>{type.toUpperCase()} Source</Text>
        <Text style={styles.sourceLastImport}>Last import: {lastImport}</Text>
      </View>
    </View>
    <View style={styles.sourceActions}>
      <TouchableOpacity style={styles.configureButton} onPress={onConfigure}>
        <Ionicons name="cog" size={16} color={COLORS.white} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.importButton} onPress={onImport}>
        <Ionicons name="download" size={16} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  </View>
);

const ImportTaskItem = ({ name, progress, status, startTime, onRetry, onCancel }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return COLORS.success;
      case 'running': return COLORS.warning;
      case 'failed': return COLORS.danger;
      case 'pending': return COLORS.gray600;
      default: return COLORS.gray600;
    }
  };

  return (
    <View style={styles.taskItem}>
      <View style={styles.taskInfo}>
        <Text style={styles.taskName}>{name}</Text>
        <Text style={styles.taskTime}>{startTime}</Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  width: `${progress}%`, 
                  backgroundColor: getStatusColor(status) 
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>{progress}%</Text>
        </View>
      </View>
      <View style={styles.taskActions}>
        <Text style={[styles.taskStatus, { color: getStatusColor(status) }]}>{status.toUpperCase()}</Text>
        {status === 'failed' && (
          <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
            <Ionicons name="refresh" size={16} color={COLORS.white} />
          </TouchableOpacity>
        )}
        {(status === 'running' || status === 'pending') && (
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Ionicons name="close" size={16} color={COLORS.white} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const ImportHistoryItem = ({ name, status, records, date, duration }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return COLORS.success;
      case 'partial': return COLORS.warning;
      case 'failed': return COLORS.danger;
      default: return COLORS.gray600;
    }
  };

  return (
    <View style={styles.historyItem}>
      <View style={styles.historyInfo}>
        <Text style={styles.historyName}>{name}</Text>
        <Text style={styles.historyDate}>{date}</Text>
      </View>
      <View style={styles.historyDetails}>
        <Text style={[styles.historyStatus, { color: getStatusColor(status) }]}>{status.toUpperCase()}</Text>
        <Text style={styles.historyRecords}>{records} records</Text>
        <Text style={styles.historyDuration}>{duration}</Text>
      </View>
    </View>
  );
};

export default function DataImportScreen() {
  const [sources, setSources] = useState([
    { id: '1', name: 'Student Records CSV', type: 'csv', lastImport: '2 hours ago', status: 'ready' },
    { id: '2', name: 'Course Catalog Excel', type: 'excel', lastImport: '1 day ago', status: 'ready' },
    { id: '3', name: 'Grade Data API', type: 'api', lastImport: 'Never', status: 'not-configured' },
    { id: '4', name: 'Enrollment Data JSON', type: 'json', lastImport: '3 days ago', status: 'ready' },
  ]);

  const [importTasks, setImportTasks] = useState([
    { id: '1', name: 'Student Records Import', progress: 75, status: 'running', startTime: '10:30 AM' },
    { id: '2', name: 'Course Catalog Update', progress: 100, status: 'completed', startTime: '9:15 AM' },
    { id: '3', name: 'Grade Import Batch', progress: 0, status: 'pending', startTime: '11:00 AM' },
    { id: '4', name: 'Enrollment Sync', progress: 100, status: 'failed', startTime: '8:45 AM' },
  ]);

  const [importHistory, setImportHistory] = useState([
    { id: '1', name: 'Student Records', status: 'success', records: 1250, date: 'Mar 9, 2024', duration: '2m 34s' },
    { id: '2', name: 'Course Catalog', status: 'success', records: 450, date: 'Mar 8, 2024', duration: '1m 12s' },
    { id: '3', name: 'Grade Import', status: 'partial', records: 890, date: 'Mar 7, 2024', duration: '3m 45s' },
    { id: '4', name: 'Enrollment Data', status: 'failed', records: 0, date: 'Mar 6, 2024', duration: '45s' },
  ]);

  const [activeTab, setActiveTab] = useState('sources');

  const handleImportSource = (sourceId) => {
    Alert.alert(
      'Import Data',
      'Are you sure you want to start importing data from this source?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          onPress: () => {
            Alert.alert('Import Started', 'Starting data import process...');
          }
        }
      ]
    );
  };

  const handleConfigureSource = (sourceId) => {
    Alert.alert(
      'Configure Source',
      'Opening source configuration...',
      [{ text: 'OK' }]
    );
  };

  const handleRetryTask = (taskId) => {
    Alert.alert(
      'Retry Import',
      'Are you sure you want to retry this import?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Retry',
          onPress: () => {
            Alert.alert('Retry Started', 'Retrying import task...');
          }
        }
      ]
    );
  };

  const handleCancelTask = (taskId) => {
    Alert.alert(
      'Cancel Import',
      'Are you sure you want to cancel this import?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Cancel Import',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Import Cancelled', 'Import task has been cancelled.');
          }
        }
      ]
    );
  };

  const handleFileImport = () => {
    Alert.alert(
      'Import File',
      'Select a file to import:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'CSV File', onPress: () => Alert.alert('CSV Selected', 'Selected CSV file for import.') },
        { text: 'Excel File', onPress: () => Alert.alert('Excel Selected', 'Selected Excel file for import.') },
        { text: 'JSON File', onPress: () => Alert.alert('JSON Selected', 'Selected JSON file for import.') },
      ]
    );
  };

  const handleRunFullImport = () => {
    Alert.alert(
      'Run Full Import',
      'This will import all configured data sources. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run Full Import',
          onPress: () => {
            Alert.alert('Full Import Started', 'Running full data import...');
          }
        }
      ]
    );
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear import history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            Alert.alert('History Cleared', 'Import history has been cleared.');
          }
        }
      ]
    );
  };

  const renderSources = () => (
    <View>
      <TouchableOpacity 
        style={styles.importButtonLarge}
        onPress={handleFileImport}
      >
        <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
        <Text style={styles.importButtonText}>Import File</Text>
      </TouchableOpacity>

      {sources.map(source => (
        <ImportSourceItem
          key={source.id}
          name={source.name}
          type={source.type}
          lastImport={source.lastImport}
          status={source.status}
          onImport={() => handleImportSource(source.id)}
          onConfigure={() => handleConfigureSource(source.id)}
        />
      ))}
    </View>
  );

  const renderTasks = () => (
    <View>
      {importTasks.map(task => (
        <ImportTaskItem
          key={task.id}
          name={task.name}
          progress={task.progress}
          status={task.status}
          startTime={task.startTime}
          onRetry={() => handleRetryTask(task.id)}
          onCancel={() => handleCancelTask(task.id)}
        />
      ))}
    </View>
  );

  const renderHistory = () => (
    <View>
      <TouchableOpacity 
        style={styles.clearButton}
        onPress={handleClearHistory}
      >
        <Ionicons name="trash" size={20} color={COLORS.white} />
        <Text style={styles.clearButtonText}>Clear History</Text>
      </TouchableOpacity>

      {importHistory.map(history => (
        <ImportHistoryItem
          key={history.id}
          name={history.name}
          status={history.status}
          records={history.records}
          date={history.date}
          duration={history.duration}
        />
      ))}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Data Import</Text>
        <Text style={styles.headerSubtitle}>Import data from external sources</Text>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'sources' && styles.activeTab]}
          onPress={() => setActiveTab('sources')}
        >
          <Ionicons 
            name="cloud-upload" 
            size={20} 
            color={activeTab === 'sources' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'sources' && styles.activeTabText]}>
            Sources
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'tasks' && styles.activeTab]}
          onPress={() => setActiveTab('tasks')}
        >
          <Ionicons 
            name="time" 
            size={20} 
            color={activeTab === 'tasks' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'tasks' && styles.activeTabText]}>
            Tasks
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'history' && styles.activeTab]}
          onPress={() => setActiveTab('history')}
        >
          <Ionicons 
            name="document-text" 
            size={20} 
            color={activeTab === 'history' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
            History
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.section}>
        {activeTab === 'sources' && renderSources()}
        {activeTab === 'tasks' && renderTasks()}
        {activeTab === 'history' && renderHistory()}
      </View>
      
      <View style={styles.statusSection}>
        <Text style={styles.sectionTitle}>Import Status</Text>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="download" size={24} color={COLORS.success} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Active Imports</Text>
            <Text style={styles.statusValue}>{importTasks.filter(t => t.status === 'running').length}</Text>
          </View>
        </View>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="time" size={24} color={COLORS.warning} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Pending Tasks</Text>
            <Text style={styles.statusValue}>{importTasks.filter(t => t.status === 'pending').length}</Text>
          </View>
        </View>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="alert" size={24} color={COLORS.danger} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Failed Imports</Text>
            <Text style={styles.statusValue}>{importTasks.filter(t => t.status === 'failed').length}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleRunFullImport}>
          <Ionicons name="play" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>Run Full Import</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.secondaryButton}>
          <Ionicons name="settings" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>Settings</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>Import Tips</Text>
        <Text style={styles.helpText}>• Verify data format before importing</Text>
        <Text style={styles.helpText}>• Run imports during off-peak hours</Text>
        <Text style={styles.helpText}>• Monitor import progress in real-time</Text>
        <Text style={styles.helpText}>• Check import logs for errors</Text>
        <Text style={styles.helpText}>• Maintain backup copies before import</Text>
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
  importButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 15,
  },
  importButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  sourceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  sourceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sourceText: {},
  sourceName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  sourceType: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  sourceLastImport: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  sourceActions: {
    flexDirection: 'row',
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
  importButton: {
    backgroundColor: COLORS.success,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  taskInfo: {
    flex: 1,
  },
  taskName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  taskTime: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 5,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.gray200,
    borderRadius: 2,
    flex: 1,
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  taskActions: {
    alignItems: 'center',
  },
  taskStatus: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 5,
  },
  retryButton: {
    backgroundColor: COLORS.warning,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.danger,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  historyInfo: {},
  historyName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  historyDate: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  historyDetails: {
    alignItems: 'flex-end',
  },
  historyStatus: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  historyRecords: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  historyDuration: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 15,
  },
  clearButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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