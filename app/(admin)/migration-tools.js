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

const MigrationPlanItem = ({ name, status, progress, type, startDate, onMigrate, onViewDetails }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return COLORS.success;
      case 'running': return COLORS.warning;
      case 'failed': return COLORS.danger;
      case 'scheduled': return COLORS.info;
      case 'pending': return COLORS.gray600;
      default: return COLORS.gray600;
    }
  };

  return (
    <View style={styles.planItem}>
      <View style={styles.planInfo}>
        <View style={[styles.planIcon, { backgroundColor: getStatusColor(status) + '20' }]}>
          <Ionicons 
            name={type === 'schema' ? 'construct' : 
                 type === 'data' ? 'download' : 
                 type === 'user' ? 'people' : 'git-merge'} 
            size={20} 
            color={getStatusColor(status)} 
          />
        </View>
        <View style={styles.planText}>
          <Text style={styles.planName}>{name}</Text>
          <Text style={styles.planType}>{type.toUpperCase()} Migration</Text>
          <Text style={styles.planDate}>Started: {startDate}</Text>
          {status === 'running' && (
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
          )}
        </View>
      </View>
      <View style={styles.planActions}>
        <Text style={[styles.planStatus, { color: getStatusColor(status) }]}>{status.toUpperCase()}</Text>
        <TouchableOpacity style={styles.viewButton} onPress={onViewDetails}>
          <Ionicons name="eye" size={16} color={COLORS.white} />
        </TouchableOpacity>
        {status !== 'running' && status !== 'completed' && (
          <TouchableOpacity style={styles.migrateButton} onPress={onMigrate}>
            <Ionicons name="play" size={16} color={COLORS.white} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const MigrationStepItem = ({ step, status, description, duration, onRetry }) => {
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
    <View style={styles.stepItem}>
      <View style={styles.stepInfo}>
        <View style={[styles.stepStatusCircle, { backgroundColor: getStatusColor(status) + '20', borderColor: getStatusColor(status) }]}>
          <Ionicons 
            name={status === 'completed' ? 'checkmark' : 
                 status === 'failed' ? 'close' : 
                 status === 'running' ? 'time' : 'ellipse'} 
            size={12} 
            color={getStatusColor(status)} 
          />
        </View>
        <View style={styles.stepText}>
          <Text style={styles.stepTitle}>{step}</Text>
          <Text style={styles.stepDescription}>{description}</Text>
          <Text style={styles.stepDuration}>{duration}</Text>
        </View>
      </View>
      {status === 'failed' && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Ionicons name="refresh" size={16} color={COLORS.white} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const MigrationHistoryItem = ({ name, status, records, date, duration }) => {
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

export default function MigrationToolsScreen() {
  const [migrationPlans, setMigrationPlans] = useState([
    { id: '1', name: 'Schema Migration v2.0', status: 'completed', progress: 100, type: 'schema', startDate: 'Mar 1, 2024' },
    { id: '2', name: 'Student Data Migration', status: 'running', progress: 75, type: 'data', startDate: 'Mar 5, 2024' },
    { id: '3', name: 'User Account Migration', status: 'scheduled', progress: 0, type: 'user', startDate: 'Mar 10, 2024' },
    { id: '4', name: 'Legacy Data Cleanup', status: 'pending', progress: 0, type: 'data', startDate: 'Mar 15, 2024' },
  ]);

  const [migrationSteps, setMigrationSteps] = useState([
    { id: '1', step: 'Validate Source Data', status: 'completed', description: 'Verify data integrity before migration', duration: '2m 34s' },
    { id: '2', step: 'Prepare Target Schema', status: 'completed', description: 'Create required tables and indexes', duration: '1m 12s' },
    { id: '3', step: 'Transfer Data', status: 'running', description: 'Copy data from source to target', duration: '5m 45s (est. 2m)' },
    { id: '4', step: 'Validate Transfer', status: 'pending', description: 'Check data completeness and accuracy', duration: 'Est. 1m 30s' },
    { id: '5', step: 'Update References', status: 'pending', description: 'Update foreign keys and references', duration: 'Est. 30s' },
  ]);

  const [migrationHistory, setMigrationHistory] = useState([
    { id: '1', name: 'Schema Migration', status: 'success', records: 125, date: 'Mar 1, 2024', duration: '8m 23s' },
    { id: '2', name: 'User Migration', status: 'success', records: 2450, date: 'Feb 28, 2024', duration: '12m 45s' },
    { id: '3', name: 'Course Data', status: 'partial', records: 1200, date: 'Feb 25, 2024', duration: '6m 18s' },
    { id: '4', name: 'Grade Migration', status: 'failed', records: 0, date: 'Feb 20, 2024', duration: '3m 12s' },
  ]);

  const [activeTab, setActiveTab] = useState('plans');

  const handleMigrate = (planId) => {
    Alert.alert(
      'Start Migration',
      'Are you sure you want to start this migration? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start Migration',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Migration Started', 'Migration process has begun.');
          }
        }
      ]
    );
  };

  const handleViewDetails = (planId) => {
    Alert.alert(
      'Migration Details',
      'Viewing detailed migration information...',
      [{ text: 'OK' }]
    );
  };

  const handleRetryStep = (stepId) => {
    Alert.alert(
      'Retry Step',
      'Are you sure you want to retry this migration step?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Retry',
          onPress: () => {
            Alert.alert('Retry Started', 'Retrying migration step...');
          }
        }
      ]
    );
  };

  const handleCreatePlan = () => {
    Alert.alert(
      'Create Migration Plan',
      'Select migration type:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Schema', onPress: () => Alert.alert('Schema Migration', 'Creating schema migration plan...') },
        { text: 'Data', onPress: () => Alert.alert('Data Migration', 'Creating data migration plan...') },
        { text: 'User', onPress: () => Alert.alert('User Migration', 'Creating user migration plan...') },
      ]
    );
  };

  const handleRunAllMigrations = () => {
    Alert.alert(
      'Run All Migrations',
      'This will run all pending migrations. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run All',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Migrations Started', 'Running all pending migrations...');
          }
        }
      ]
    );
  };

  const handleRollback = () => {
    Alert.alert(
      'Rollback Migration',
      'This will rollback the last migration. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Rollback',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Rollback Started', 'Rolling back migration...');
          }
        }
      ]
    );
  };

  const renderPlans = () => (
    <View>
      <TouchableOpacity 
        style={styles.createButton}
        onPress={handleCreatePlan}
      >
        <Ionicons name="add" size={20} color={COLORS.white} />
        <Text style={styles.createButtonText}>Create Plan</Text>
      </TouchableOpacity>

      {migrationPlans.map(plan => (
        <MigrationPlanItem
          key={plan.id}
          name={plan.name}
          status={plan.status}
          progress={plan.progress}
          type={plan.type}
          startDate={plan.startDate}
          onMigrate={() => handleMigrate(plan.id)}
          onViewDetails={() => handleViewDetails(plan.id)}
        />
      ))}
    </View>
  );

  const renderSteps = () => (
    <View>
      {migrationSteps.map(step => (
        <MigrationStepItem
          key={step.id}
          step={step.step}
          status={step.status}
          description={step.description}
          duration={step.duration}
          onRetry={() => handleRetryStep(step.id)}
        />
      ))}
    </View>
  );

  const renderHistory = () => (
    <View>
      {migrationHistory.map(history => (
        <MigrationHistoryItem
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
        <Text style={styles.headerTitle}>Migration Tools</Text>
        <Text style={styles.headerSubtitle}>Manage data and schema migrations</Text>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'plans' && styles.activeTab]}
          onPress={() => setActiveTab('plans')}
        >
          <Ionicons 
            name="git-merge" 
            size={20} 
            color={activeTab === 'plans' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'plans' && styles.activeTabText]}>
            Plans
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'steps' && styles.activeTab]}
          onPress={() => setActiveTab('steps')}
        >
          <Ionicons 
            name="time" 
            size={20} 
            color={activeTab === 'steps' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'steps' && styles.activeTabText]}>
            Steps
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
        {activeTab === 'plans' && renderPlans()}
        {activeTab === 'steps' && renderSteps()}
        {activeTab === 'history' && renderHistory()}
      </View>
      
      <View style={styles.statusSection}>
        <Text style={styles.sectionTitle}>Migration Status</Text>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="git-merge" size={24} color={COLORS.success} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Completed Migrations</Text>
            <Text style={styles.statusValue}>{migrationPlans.filter(p => p.status === 'completed').length}</Text>
          </View>
        </View>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="time" size={24} color={COLORS.warning} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Running Migrations</Text>
            <Text style={styles.statusValue}>{migrationPlans.filter(p => p.status === 'running').length}</Text>
          </View>
        </View>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            <Ionicons name="alert" size={24} color={COLORS.danger} />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Failed Migrations</Text>
            <Text style={styles.statusValue}>{migrationPlans.filter(p => p.status === 'failed').length}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleRunAllMigrations}>
          <Ionicons name="play" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>Run All Migrations</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.warningButton} onPress={handleRollback}>
          <Ionicons name="refresh" size={20} color={COLORS.white} />
          <Text style={styles.buttonText}>Rollback</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.warningSection}>
        <Text style={styles.warningTitle}>⚠️ Important Migration Notes</Text>
        <Text style={styles.warningText}>• Always backup data before running migrations</Text>
        <Text style={styles.warningText}>• Run migrations during maintenance windows</Text>
        <Text style={styles.warningText}>• Monitor migration progress closely</Text>
        <Text style={styles.warningText}>• Have rollback plans ready</Text>
        <Text style={styles.warningText}>• Test migrations in staging first</Text>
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 15,
  },
  createButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  planItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  planInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  planIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  planText: {},
  planName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  planType: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  planDate: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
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
  planActions: {
    alignItems: 'center',
  },
  planStatus: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 5,
  },
  viewButton: {
    backgroundColor: COLORS.info,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  migrateButton: {
    backgroundColor: COLORS.success,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  stepInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  stepStatusCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepText: {},
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  stepDescription: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  stepDuration: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  retryButton: {
    backgroundColor: COLORS.warning,
    width: 28,
    height: 28,
    borderRadius: 14,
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
  warningButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning,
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
  warningSection: {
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
  warningTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.warning,
    marginBottom: 10,
  },
  warningText: {
    fontSize: 14,
    color: COLORS.gray700,
    marginBottom: 5,
  },
});