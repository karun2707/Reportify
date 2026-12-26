import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const BackupRestorePage = () => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);
  const [restoreProgress, setRestoreProgress] = useState(0);
  const [selectedBackup, setSelectedBackup] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupConfig, setBackupConfig] = useState({
    frequency: 'daily',
    retention: 30,
    includeFiles: true,
    includeDatabase: true,
    includeLogs: false,
    encryption: true
  });

  // Mock data for backups
  const mockBackups = [
    {
      id: '1',
      name: 'Daily Backup - Jan 15, 2024',
      size: '2.4 GB',
      timestamp: new Date('2024-01-15T02:00:00'),
      status: 'completed',
      location: '/backups/daily_20240115.zip',
      type: 'full',
      encrypted: true
    },
    {
      id: '2',
      name: 'Weekly Backup - Jan 14, 2024',
      size: '1.8 GB',
      timestamp: new Date('2024-01-14T03:00:00'),
      status: 'completed',
      location: '/backups/weekly_20240114.zip',
      type: 'full',
      encrypted: true
    },
    {
      id: '3',
      name: 'Manual Backup - Jan 13, 2024',
      size: '3.1 GB',
      timestamp: new Date('2024-01-13T15:30:00'),
      status: 'completed',
      location: '/backups/manual_20240113.zip',
      type: 'full',
      encrypted: true
    },
    {
      id: '4',
      name: 'Daily Backup - Jan 12, 2024',
      size: '2.2 GB',
      timestamp: new Date('2024-01-12T02:00:00'),
      status: 'failed',
      location: '/backups/daily_20240112.zip',
      type: 'full',
      encrypted: true
    },
    {
      id: '5',
      name: 'Weekly Backup - Jan 07, 2024',
      size: '1.9 GB',
      timestamp: new Date('2024-01-07T03:00:00'),
      status: 'completed',
      location: '/backups/weekly_20240107.zip',
      type: 'full',
      encrypted: true
    }
  ];

  useEffect(() => {
    loadBackups();
  }, []);

  const loadBackups = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setBackups(mockBackups);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBackups();
    setRefreshing(false);
  };

  const performBackup = async () => {
    setIsBackingUp(true);
    setBackupProgress(0);
    
    // Simulate backup process
    const interval = setInterval(() => {
      setBackupProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsBackingUp(false);
            // Add new backup to list
            const newBackup = {
              id: (backups.length + 1).toString(),
              name: `Manual Backup - ${new Date().toLocaleDateString()}`,
              size: '2.5 GB',
              timestamp: new Date(),
              status: 'completed',
              location: `/backups/manual_${Date.now()}.zip`,
              type: 'full',
              encrypted: backupConfig.encryption
            };
            setBackups([newBackup, ...backups]);
            Alert.alert('Success', 'Backup completed successfully');
          }, 500);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  const restoreBackup = async (backup) => {
    setIsRestoring(true);
    setRestoreProgress(0);
    setSelectedBackup(backup);
    
    // Simulate restore process
    const interval = setInterval(() => {
      setRestoreProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsRestoring(false);
            setSelectedBackup(null);
            Alert.alert('Success', `Backup restored successfully from ${backup.name}`);
          }, 500);
          return 100;
        }
        return prev + 5;
      });
    }, 400);
  };

  const deleteBackup = (backupId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this backup? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            setBackups(backups.filter(backup => backup.id !== backupId));
            Alert.alert('Success', 'Backup deleted successfully');
          }
        }
      ]
    );
  };

  const downloadBackup = (backup) => {
    Alert.alert(
      'Download Backup',
      `Do you want to download ${backup.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Download', 
          onPress: () => {
            Alert.alert('Download Started', `Downloading ${backup.name} to your device`);
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    return status === 'completed' ? COLORS.green600 : COLORS.red600;
  };

  const BackupItem = ({ item }) => (
    <View style={styles.backupItem}>
      <View style={styles.backupHeader}>
        <View style={styles.backupInfo}>
          <Text style={styles.backupName}>{item.name}</Text>
          <Text style={styles.backupSize}>{item.size}</Text>
        </View>
        <View style={styles.backupStatus}>
          <Ionicons 
            name={item.status === 'completed' ? 'checkmark-circle' : 'alert-circle'} 
            size={20} 
            color={getStatusColor(item.status)} 
          />
          <Text style={[styles.backupStatusText, { color: getStatusColor(item.status) }]}>
            {item.status}
          </Text>
        </View>
      </View>
      
      <View style={styles.backupDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date:</Text>
          <Text style={styles.detailValue}>{item.timestamp.toLocaleString()}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Location:</Text>
          <Text style={styles.detailValue} numberOfLines={1}>{item.location}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Type:</Text>
          <Text style={styles.detailValue}>{item.type}</Text>
        </View>
      </View>
      
      <View style={styles.backupActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.restoreButton]}
          onPress={() => restoreBackup(item)}
        >
          <Ionicons name="refresh" size={16} color="white" />
          <Text style={styles.actionButtonText}>Restore</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.downloadButton]}
          onPress={() => downloadBackup(item)}
        >
          <Ionicons name="download" size={16} color="white" />
          <Text style={styles.actionButtonText}>Download</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteBackup(item.id)}
        >
          <Ionicons name="trash" size={16} color="white" />
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading backup information...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Backup & Restore</Text>
        <Text style={styles.headerSubtitle}>Manage system backups and restore operations</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="save-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{backups.length}</Text>
            <Text style={styles.statLabel}>Total Backups</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>
              {backups.filter(b => b.status === 'completed').length}
            </Text>
            <Text style={styles.statLabel}>Successful</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="warning-outline" size={24} color={COLORS.red600} />
          <View>
            <Text style={styles.statValue}>
              {backups.filter(b => b.status === 'failed').length}
            </Text>
            <Text style={styles.statLabel}>Failed</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActionsContainer}>
        <TouchableOpacity
          style={[styles.quickActionButton, styles.backupButton]}
          onPress={() => setShowBackupModal(true)}
        >
          <Ionicons name="save-outline" size={24} color="white" />
          <Text style={styles.quickActionText}>Create Backup</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.quickActionButton, styles.scheduleButton]}
          onPress={() => setShowScheduleModal(true)}
        >
          <Ionicons name="time-outline" size={24} color="white" />
          <Text style={styles.quickActionText}>Schedule Backup</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Indicators */}
      {(isBackingUp || isRestoring) && (
        <View style={styles.progressContainer}>
          {isBackingUp && (
            <View style={styles.progressBar}>
              <Text style={styles.progressTitle}>Creating Backup...</Text>
              <View style={styles.progressBarBackground}>
                <View 
                  style={[styles.progressBarFill, { width: `${backupProgress}%` }]} 
                />
              </View>
              <Text style={styles.progressText}>{backupProgress}%</Text>
            </View>
          )}
          
          {isRestoring && (
            <View style={styles.progressBar}>
              <Text style={styles.progressTitle}>Restoring from Backup...</Text>
              <View style={styles.progressBarBackground}>
                <View 
                  style={[styles.progressBarFill, { width: `${restoreProgress}%` }]} 
                />
              </View>
              <Text style={styles.progressText}>{restoreProgress}%</Text>
            </View>
          )}
        </View>
      )}

      {/* Backups List */}
      <View style={styles.backupsContainer}>
        <Text style={styles.sectionTitle}>Recent Backups</Text>
        <FlatList
          data={backups}
          renderItem={({ item }) => <BackupItem item={item} />}
          keyExtractor={(item) => item.id}
          style={styles.backupsList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="save-outline" size={48} color={COLORS.gray400} />
              <Text style={styles.emptyStateText}>No backups found</Text>
              <Text style={styles.emptyStateSubtext}>Create your first backup to get started</Text>
            </View>
          }
        />
      </View>

      {/* Backup Creation Modal */}
      <Modal
        visible={showBackupModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create New Backup</Text>
            <TouchableOpacity
              onPress={() => setShowBackupModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.backupForm}>
            <View style={styles.optionGroup}>
              <Text style={styles.optionLabel}>Backup Type</Text>
              <View style={styles.optionButtons}>
                <TouchableOpacity
                  style={[
                    styles.optionButton,
                    backupConfig.type === 'full' && styles.selectedOptionButton
                  ]}
                  onPress={() => setBackupConfig({...backupConfig, type: 'full'})}
                >
                  <Text style={[
                    styles.optionButtonText,
                    backupConfig.type === 'full' && styles.selectedOptionButtonText
                  ]}>
                    Full Backup
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.optionButton,
                    backupConfig.type === 'partial' && styles.selectedOptionButton
                  ]}
                  onPress={() => setBackupConfig({...backupConfig, type: 'partial'})}
                >
                  <Text style={[
                    styles.optionButtonText,
                    backupConfig.type === 'partial' && styles.selectedOptionButtonText
                  ]}>
                    Partial Backup
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.optionGroup}>
              <Text style={styles.optionLabel}>Include Data</Text>
              <View style={styles.checkboxGroup}>
                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() => setBackupConfig({...backupConfig, includeFiles: !backupConfig.includeFiles})}
                >
                  <View style={[
                    styles.checkbox,
                    backupConfig.includeFiles && styles.checkboxChecked
                  ]}>
                    {backupConfig.includeFiles && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Files and Documents</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() => setBackupConfig({...backupConfig, includeDatabase: !backupConfig.includeDatabase})}
                >
                  <View style={[
                    styles.checkbox,
                    backupConfig.includeDatabase && styles.checkboxChecked
                  ]}>
                    {backupConfig.includeDatabase && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Database</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() => setBackupConfig({...backupConfig, includeLogs: !backupConfig.includeLogs})}
                >
                  <View style={[
                    styles.checkbox,
                    backupConfig.includeLogs && styles.checkboxChecked
                  ]}>
                    {backupConfig.includeLogs && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>System Logs</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.optionGroup}>
              <Text style={styles.optionLabel}>Security Options</Text>
              <View style={styles.checkboxRow}>
                <TouchableOpacity
                  onPress={() => setBackupConfig({...backupConfig, encryption: !backupConfig.encryption})}
                >
                  <View style={[
                    styles.checkbox,
                    backupConfig.encryption && styles.checkboxChecked
                  ]}>
                    {backupConfig.encryption && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </View>
                </TouchableOpacity>
                <Text style={styles.checkboxLabel}>Encrypt Backup</Text>
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => setShowBackupModal(false)}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.createButton]}
                onPress={performBackup}
              >
                <Text style={styles.actionButtonText}>Create Backup</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Schedule Backup Modal */}
      <Modal
        visible={showScheduleModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Schedule Automatic Backup</Text>
            <TouchableOpacity
              onPress={() => setShowScheduleModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.backupForm}>
            <View style={styles.optionGroup}>
              <Text style={styles.optionLabel}>Backup Frequency</Text>
              <View style={styles.pickerContainer}>
                {['hourly', 'daily', 'weekly', 'monthly'].map(freq => (
                  <TouchableOpacity
                    key={freq}
                    style={[
                      styles.pickerOption,
                      backupConfig.frequency === freq && styles.selectedPickerOption
                    ]}
                    onPress={() => setBackupConfig({...backupConfig, frequency: freq})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      backupConfig.frequency === freq && styles.selectedPickerOptionText
                    ]}>
                      {freq.charAt(0).toUpperCase() + freq.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.optionGroup}>
              <Text style={styles.optionLabel}>Retention Period</Text>
              <View style={styles.pickerContainer}>
                {[7, 14, 30, 60, 90].map(days => (
                  <TouchableOpacity
                    key={days}
                    style={[
                      styles.pickerOption,
                      backupConfig.retention === days && styles.selectedPickerOption
                    ]}
                    onPress={() => setBackupConfig({...backupConfig, retention: days})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      backupConfig.retention === days && styles.selectedPickerOptionText
                    ]}>
                      {days} Days
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.optionGroup}>
              <Text style={styles.optionLabel}>Backup Time</Text>
              <View style={styles.timePicker}>
                <Text style={styles.timeText}>02:00 AM</Text>
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => setShowScheduleModal(false)}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.scheduleButton]}
                onPress={() => {
                  Alert.alert('Success', 'Backup schedule updated successfully');
                  setShowScheduleModal(false);
                }}
              >
                <Text style={styles.actionButtonText}>Schedule</Text>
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 4,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  backupButton: {
    backgroundColor: COLORS.primary,
  },
  scheduleButton: {
    backgroundColor: COLORS.secondary,
  },
  quickActionText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressBar: {
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: COLORS.gray300,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  progressText: {
    alignSelf: 'flex-end',
    fontSize: 12,
    color: COLORS.text,
    marginTop: 4,
  },
  backupsContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  backupsList: {
    flex: 1,
  },
  backupItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  backupInfo: {
    flex: 1,
  },
  backupName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  backupSize: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  backupStatus: {
    alignItems: 'flex-end',
  },
  backupStatusText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  backupDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray600,
    width: 70,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  backupActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 6,
    marginHorizontal: 2,
  },
  restoreButton: {
    backgroundColor: COLORS.orange600,
  },
  downloadButton: {
    backgroundColor: COLORS.blue600,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: COLORS.gray600,
    marginTop: 8,
    textAlign: 'center',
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
  backupForm: {
    flex: 1,
    padding: 16,
  },
  optionGroup: {
    marginBottom: 20,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  optionButtons: {
    flexDirection: 'row',
  },
  optionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    alignItems: 'center',
  },
  selectedOptionButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionButtonText: {
    fontSize: 14,
    color: COLORS.text,
  },
  selectedOptionButtonText: {
    color: 'white',
  },
  checkboxGroup: {
    marginBottom: 12,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.gray400,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxLabel: {
    fontSize: 14,
    color: COLORS.text,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pickerOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedPickerOption: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pickerOptionText: {
    fontSize: 14,
    color: COLORS.text,
  },
  selectedPickerOptionText: {
    color: 'white',
  },
  timePicker: {
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray300,
  },
  timeText: {
    fontSize: 16,
    color: COLORS.text,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: 16,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: COLORS.gray500,
  },
  createButton: {
    backgroundColor: COLORS.primary,
  },
  scheduleButton: {
    backgroundColor: COLORS.secondary,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default BackupRestorePage;