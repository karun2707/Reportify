import { useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useData } from '../context/DataContext';
import { offlineSyncService } from '../services/offlineSyncService';

const OfflineSettingsScreen = () => {
  const { getSyncStats, processQueuedOperations } = useData();
  const [syncStats, setSyncStats] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadSyncStats();
  }, []);

  const loadSyncStats = async () => {
    try {
      const stats = await getSyncStats();
      setSyncStats(stats);
    } catch (error) {
      console.warn('Error loading sync stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSyncStats();
    setRefreshing(false);
  };

  const handleSyncNow = async () => {
    try {
      if (!syncStats || syncStats.queuedOperations === 0) {
        Alert.alert('Sync Complete', 'No offline data to sync.');
        return;
      }

      Alert.alert(
        'Sync Confirmation',
        `Are you sure you want to sync ${syncStats.queuedOperations} offline operations?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Sync Now',
            onPress: async () => {
              try {
                const result = await processQueuedOperations();
                
                if (result.success > 0) {
                  Alert.alert(
                    'Sync Complete',
                    `Successfully synced ${result.success} operations. ${result.failed} failed.`
                  );
                } else if (result.failed > 0) {
                  Alert.alert(
                    'Sync Partially Failed',
                    `Failed to sync ${result.failed} operations. Please try again.`
                  );
                } else {
                  Alert.alert('Sync Complete', 'All operations synced successfully.');
                }
                
                // Refresh stats
                await loadSyncStats();
              } catch (error) {
                console.warn('Error during sync:', error);
                Alert.alert(
                  'Sync Error',
                  'An error occurred while syncing offline data. Please try again.'
                );
              }
            }
          }
        ]
      );
    } catch (error) {
      console.warn('Error initiating sync:', error);
      Alert.alert(
        'Sync Error',
        'An error occurred while initiating sync. Please try again.'
      );
    }
  };

  const handleRetryFailed = async () => {
    try {
      const count = await offlineSyncService.retryFailedOperations();
      if (count > 0) {
        Alert.alert(
          'Retry Initiated',
          `Retrying ${count} failed operations. They will be processed on next sync.`
        );
      } else {
        Alert.alert('No Failed Operations', 'There are no failed operations to retry.');
      }
      await loadSyncStats();
    } catch (error) {
      console.warn('Error retrying failed operations:', error);
      Alert.alert(
        'Retry Error',
        'An error occurred while retrying failed operations.'
      );
    }
  };

  const handleClearQueue = async () => {
    try {
      Alert.alert(
        'Clear Queue',
        'Are you sure you want to clear all queued operations? This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Clear',
            onPress: async () => {
              try {
                await offlineSyncService.clearQueue();
                Alert.alert('Queue Cleared', 'Offline operation queue has been cleared.');
                await loadSyncStats();
              } catch (error) {
                console.warn('Error clearing queue:', error);
                Alert.alert(
                  'Clear Error',
                  'An error occurred while clearing the offline queue.'
                );
              }
            }
          }
        ]
      );
    } catch (error) {
      console.warn('Error initiating queue clear:', error);
    }
  };

  const handleEnableOfflineMode = async () => {
    try {
      await offlineSyncService.enableOfflineMode();
      Alert.alert('Offline Mode', 'Offline mode has been enabled manually.');
      await loadSyncStats();
    } catch (error) {
      console.warn('Error enabling offline mode:', error);
      Alert.alert(
        'Error',
        'An error occurred while enabling offline mode.'
      );
    }
  };

  const handleDisableOfflineMode = async () => {
    try {
      await offlineSyncService.disableOfflineMode();
      Alert.alert('Online Mode', 'Online mode has been enabled.');
      await loadSyncStats();
    } catch (error) {
      console.warn('Error disabling offline mode:', error);
      Alert.alert(
        'Error',
        'An error occurred while disabling offline mode.'
      );
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleString();
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Offline Settings</Text>
        <Text style={styles.subtitle}>Manage your offline data and synchronization</Text>
      </View>

      {syncStats && (
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{syncStats.queuedOperations}</Text>
            <Text style={styles.statLabel}>Queued Operations</Text>
          </View>
          
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValueSmall}>{syncStats.pendingOperations}</Text>
              <Text style={styles.statLabelSmall}>Pending</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statValueSmall}>{syncStats.completedOperations}</Text>
              <Text style={styles.statLabelSmall}>Completed</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statValueSmall}>{syncStats.failedOperations}</Text>
              <Text style={styles.statLabelSmall}>Failed</Text>
            </View>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{syncStats.cachedItems}</Text>
            <Text style={styles.statLabel}>Cached Items</Text>
          </View>
          
          <View style={styles.statusContainer}>
            <Text style={styles.statusLabel}>Offline Mode:</Text>
            <Text style={[
              styles.statusValue,
              syncStats.offlineMode ? styles.statusEnabled : styles.statusDisabled
            ]}>
              {syncStats.offlineMode ? 'Enabled' : 'Disabled'}
            </Text>
            {syncStats.offlineSince && (
              <Text style={styles.statusSince}>
                Since: {formatTime(syncStats.offlineSince)}
              </Text>
            )}
          </View>
        </View>
      )}

      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleSyncNow}>
          <Text style={styles.buttonText}>Sync Now</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.secondaryButton} onPress={handleRetryFailed}>
          <Text style={styles.buttonText}>Retry Failed Operations</Text>
        </TouchableOpacity>
        
        <View style={styles.toggleButtons}>
          <TouchableOpacity 
            style={[
              styles.toggleButton, 
              syncStats?.offlineMode ? styles.toggleButtonDisabled : styles.toggleButtonActive
            ]} 
            onPress={handleEnableOfflineMode}
            disabled={syncStats?.offlineMode}
          >
            <Text style={styles.buttonText}>Enable Offline Mode</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.toggleButton, 
              syncStats?.offlineMode ? styles.toggleButtonActive : styles.toggleButtonDisabled
            ]} 
            onPress={handleDisableOfflineMode}
            disabled={!syncStats?.offlineMode}
          >
            <Text style={styles.buttonText}>Disable Offline Mode</Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity style={styles.dangerButton} onPress={handleClearQueue}>
          <Text style={styles.buttonText}>Clear Queue</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>How Offline Mode Works</Text>
        <Text style={styles.infoText}>
          When offline, your actions are saved locally and automatically synced when you reconnect to the internet.
        </Text>
        <Text style={styles.infoText}>
          You can manually sync your data at any time using the "Sync Now" button.
        </Text>
        <Text style={styles.infoText}>
          Failed operations can be retried using the "Retry Failed Operations" button.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statCard: {
    alignItems: 'center',
    padding: 15,
    marginBottom: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007bff',
  },
  statLabel: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statValueSmall: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007bff',
  },
  statLabelSmall: {
    fontSize: 14,
    color: '#666',
    marginTop: 3,
  },
  statusContainer: {
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  statusLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  statusValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statusEnabled: {
    color: '#28a745',
  },
  statusDisabled: {
    color: '#dc3545',
  },
  statusSince: {
    fontSize: 14,
    color: '#666',
  },
  actionsContainer: {
    margin: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  primaryButton: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  secondaryButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  toggleButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  toggleButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  toggleButtonActive: {
    backgroundColor: '#ffc107',
  },
  toggleButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  dangerButton: {
    backgroundColor: '#dc3545',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoContainer: {
    margin: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
});

export default OfflineSettingsScreen;