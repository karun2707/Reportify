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

const OfflineResourceItem = ({ title, type, size, lastUpdated, onDownload, onOpen }) => (
  <View style={styles.resourceItem}>
    <View style={styles.resourceInfo}>
      <View style={[styles.resourceIcon, { backgroundColor: COLORS.gray100 }]}>
        <Ionicons 
          name={type === 'pdf' ? 'document' : 
               type === 'video' ? 'videocam' : 
               type === 'audio' ? 'musical-notes' : 
               type === 'config' ? 'settings' :
               type === 'backup' ? 'save' :
               type === 'log' ? 'document-text' :
               'folder'} 
          size={20} 
          color={COLORS.gray600} 
        />
      </View>
      <View style={styles.resourceText}>
        <Text style={styles.resourceTitle} numberOfLines={1}>{title}</Text>
        <Text style={styles.resourceMeta}>{type.toUpperCase()} • {size}</Text>
        <Text style={styles.resourceDate}>Updated: {lastUpdated}</Text>
      </View>
    </View>
    <View style={styles.resourceActions}>
      <TouchableOpacity style={styles.openButton} onPress={onOpen}>
        <Ionicons name="eye" size={16} color={COLORS.white} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.downloadButton} onPress={onDownload}>
        <Ionicons name="download" size={16} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  </View>
);

const SyncItem = ({ title, status, progress, onSync }) => (
  <View style={styles.syncItem}>
    <View style={styles.syncInfo}>
      <Text style={styles.syncTitle}>{title}</Text>
      <Text style={styles.syncStatus}>{status}</Text>
    </View>
    {progress !== undefined && (
      <View style={styles.syncProgress}>
        <View style={[styles.syncProgressBar, { width: `${progress}%` }]} />
      </View>
    )}
    <TouchableOpacity style={styles.syncButton} onPress={onSync}>
      <Ionicons name="sync" size={16} color={COLORS.white} />
    </TouchableOpacity>
  </View>
);

const SystemStatusItem = ({ title, status, icon, color }) => (
  <View style={styles.statusItem}>
    <View style={[styles.statusIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={20} color={color} />
    </View>
    <View style={styles.statusInfo}>
      <Text style={styles.statusTitle}>{title}</Text>
      <Text style={[styles.statusText, { color: color }]}>{status}</Text>
    </View>
  </View>
);

export default function OfflineModeScreen() {
  const [isOffline, setIsOffline] = useState(true);
  const [availableResources, setAvailableResources] = useState([
    { id: '1', title: 'System Configuration Guide', type: 'pdf', size: '1.2 MB', lastUpdated: '2 hours ago', downloaded: true },
    { id: '2', title: 'User Management Documentation', type: 'pdf', size: '2.4 MB', lastUpdated: '1 day ago', downloaded: false },
    { id: '3', title: 'Database Schema', type: 'pdf', size: '0.8 MB', lastUpdated: '3 days ago', downloaded: true },
    { id: '4', title: 'System Architecture Video', type: 'video', size: '18.7 MB', lastUpdated: '5 days ago', downloaded: false },
    { id: '5', title: 'Security Protocols', type: 'pdf', size: '1.5 MB', lastUpdated: '1 week ago', downloaded: true },
    { id: '6', title: 'Backup Procedures', type: 'config', size: '0.3 MB', lastUpdated: '2 weeks ago', downloaded: false },
  ]);
  
  const [syncItems, setSyncItems] = useState([
    { id: '1', title: 'System Logs', status: 'Synced', synced: true },
    { id: '2', title: 'User Data', status: 'Synced', synced: true },
    { id: '3', title: 'Configuration Changes', status: 'Pending sync', synced: false },
    { id: '4', title: 'Audit Trail', status: 'Synced', synced: true },
  ]);
  
  const [systemStatus, setSystemStatus] = useState([
    { id: '1', title: 'Database', status: 'Online', icon: 'server', color: COLORS.success },
    { id: '2', title: 'API Service', status: 'Online', icon: 'code-slash', color: COLORS.success },
    { id: '3', title: 'Email Service', status: 'Offline', icon: 'mail', color: COLORS.warning },
    { id: '4', title: 'File Storage', status: 'Online', icon: 'cloud', color: COLORS.success },
    { id: '5', title: 'Analytics Service', status: 'Offline', icon: 'analytics', color: COLORS.warning },
  ]);
  
  const [storageStats, setStorageStats] = useState({
    used: 456.8,
    total: 2000,
    available: 1543.2
  });

  const handleDownload = (resourceId) => {
    Alert.alert(
      'Download Resource',
      'Would you like to download this resource for offline use?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Download',
          onPress: () => {
            setAvailableResources(resources => 
              resources.map(res => 
                res.id === resourceId ? { ...res, downloaded: true } : res
              )
            );
            Alert.alert('Download Started', 'Resource is being downloaded for offline use.');
          }
        }
      ]
    );
  };

  const handleOpen = (resourceId) => {
    const resource = availableResources.find(r => r.id === resourceId);
    if (resource && resource.downloaded) {
      Alert.alert('Open Resource', `Opening ${resource.title} for offline viewing.`);
    } else {
      Alert.alert('Not Available', 'This resource is not downloaded for offline use.');
    }
  };

  const handleSync = (itemId) => {
    Alert.alert(
      'Sync Data',
      'Would you like to sync this data?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sync Now',
          onPress: () => {
            setSyncItems(items => 
              items.map(item => 
                item.id === itemId ? { ...item, status: 'Syncing...', synced: false } : item
              )
            );
            // Simulate sync process
            setTimeout(() => {
              setSyncItems(items => 
                items.map(item => 
                  item.id === itemId ? { ...item, status: 'Synced', synced: true } : item
                )
              );
            }, 2000);
          }
        }
      ]
    );
  };

  const toggleOfflineMode = () => {
    setIsOffline(!isOffline);
    Alert.alert(
      'Offline Mode',
      `Offline mode is now ${!isOffline ? 'disabled' : 'enabled'}.`,
      [{ text: 'OK' }]
    );
  };

  const handleClearDownloads = () => {
    Alert.alert(
      'Clear Downloads',
      'Are you sure you want to clear all downloaded offline resources?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setAvailableResources(resources => 
              resources.map(res => ({ ...res, downloaded: false }))
            );
          }
        }
      ]
    );
  };

  const handleCheckConnectivity = () => {
    Alert.alert(
      'Network Status',
      isOffline 
        ? 'You are currently in offline mode. Connect to the internet to access online features.' 
        : 'You are connected to the internet. Online features are available.',
      [{ text: 'OK' }]
    );
  };

  const handleSystemMaintenance = () => {
    Alert.alert(
      'System Maintenance',
      'Perform system maintenance tasks while offline?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: () => {
            Alert.alert('Maintenance Started', 'Performing system maintenance tasks...');
          }
        }
      ]
    );
  };

  const handleViewSystemLogs = () => {
    Alert.alert('System Logs', 'Accessing offline system logs...');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Offline Mode</Text>
        <Text style={styles.headerSubtitle}>Manage system resources and configuration offline</Text>
      </View>
      
      <View style={styles.statusCard}>
        <View style={styles.statusInfo}>
          <Ionicons 
            name={isOffline ? "airplane" : "wifi"} 
            size={24} 
            color={isOffline ? COLORS.warning : COLORS.success} 
          />
          <View style={styles.statusText}>
            <Text style={styles.statusTitle}>
              {isOffline ? 'Offline Mode Active' : 'Online Mode Active'}
            </Text>
            <Text style={styles.statusDescription}>
              {isOffline 
                ? 'You can access downloaded system resources offline' 
                : 'Online features are available'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.statusButton} onPress={toggleOfflineMode}>
          <Ionicons name={isOffline ? "wifi" : "airplane"} size={20} color={COLORS.white} />
          <Text style={styles.statusButtonText}>
            {isOffline ? 'Go Online' : 'Go Offline'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Status</Text>
        
        {systemStatus.map(status => (
          <SystemStatusItem
            key={status.id}
            title={status.title}
            status={status.status}
            icon={status.icon}
            color={status.color}
          />
        ))}
      </View>
      
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Downloaded Resources</Text>
          <Text style={styles.sectionSubtitle}>
            {availableResources.filter(r => r.downloaded).length} of {availableResources.length} downloaded
          </Text>
        </View>
        
        {availableResources.filter(r => r.downloaded).map(resource => (
          <OfflineResourceItem
            key={resource.id}
            title={resource.title}
            type={resource.type}
            size={resource.size}
            lastUpdated={resource.lastUpdated}
            onDownload={() => handleDownload(resource.id)}
            onOpen={() => handleOpen(resource.id)}
          />
        ))}
        
        {availableResources.filter(r => r.downloaded).length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="cloud-download" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyTitle}>No Downloaded Resources</Text>
            <Text style={styles.emptySubtitle}>Download system resources to access them offline</Text>
          </View>
        )}
      </View>
      
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Available for Download</Text>
          <Text style={styles.sectionSubtitle}>
            {availableResources.filter(r => !r.downloaded).length} items available
          </Text>
        </View>
        
        {availableResources.filter(r => !r.downloaded).map(resource => (
          <OfflineResourceItem
            key={resource.id}
            title={resource.title}
            type={resource.type}
            size={resource.size}
            lastUpdated={resource.lastUpdated}
            onDownload={() => handleDownload(resource.id)}
            onOpen={() => handleOpen(resource.id)}
          />
        ))}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sync Status</Text>
        
        {syncItems.map(item => (
          <SyncItem
            key={item.id}
            title={item.title}
            status={item.status}
            progress={item.synced ? 100 : undefined}
            onSync={() => handleSync(item.id)}
          />
        ))}
      </View>
      
      <View style={styles.storageSection}>
        <Text style={styles.sectionTitle}>Storage Usage</Text>
        
        <View style={styles.storageInfo}>
          <Text style={styles.storageText}>Used: {storageStats.used} MB</Text>
          <Text style={styles.storageText}>Available: {storageStats.available} MB</Text>
          <Text style={styles.storageText}>Total: {storageStats.total} MB</Text>
        </View>
        
        <View style={styles.storageBar}>
          <View 
            style={[
              styles.storageFill, 
              { 
                width: `${(storageStats.used / storageStats.total) * 100}%`,
                backgroundColor: (storageStats.used / storageStats.total) > 0.8 ? COLORS.danger : COLORS.success
              }
            ]} 
          />
        </View>
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={handleCheckConnectivity}>
          <Ionicons name="information-circle" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Check Connectivity</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.secondaryButton} onPress={handleSystemMaintenance}>
          <Ionicons name="construct" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Maintenance</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.tertiaryButton} onPress={handleViewSystemLogs}>
          <Ionicons name="document-text" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>View Logs</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.bottomAction}>
        <TouchableOpacity style={styles.clearButton} onPress={handleClearDownloads}>
          <Ionicons name="trash" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Clear Downloads</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>Admin Offline Mode Tips</Text>
        <Text style={styles.helpText}>• Access critical system documentation offline</Text>
        <Text style={styles.helpText}>• Monitor system status while disconnected</Text>
        <Text style={styles.helpText}>• Perform basic maintenance tasks offline</Text>
        <Text style={styles.helpText}>• System changes will sync when reconnected</Text>
        <Text style={styles.helpText}>• Clear downloads to free up storage space</Text>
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
  statusCard: {
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusText: {
    marginLeft: 10,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  statusDescription: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  statusButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  resourceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  resourceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  resourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resourceText: {},
  resourceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  resourceMeta: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  resourceDate: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  resourceActions: {
    flexDirection: 'row',
  },
  openButton: {
    backgroundColor: COLORS.primary,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  downloadButton: {
    backgroundColor: COLORS.success,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  syncInfo: {
    flex: 1,
  },
  syncTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  syncStatus: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  syncProgress: {
    height: 4,
    backgroundColor: COLORS.gray200,
    borderRadius: 2,
    flex: 1,
    marginRight: 10,
  },
  syncProgressBar: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 2,
  },
  syncButton: {
    backgroundColor: COLORS.info,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray600,
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.gray500,
    marginTop: 5,
    textAlign: 'center',
  },
  storageSection: {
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
  storageInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  storageText: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  storageBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  storageFill: {
    height: '100%',
    borderRadius: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
  },
  bottomAction: {
    padding: 10,
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.info,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 25,
    flex: 1,
    marginRight: 5,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 25,
    flex: 1,
    marginHorizontal: 5,
  },
  tertiaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 25,
    flex: 1,
    marginLeft: 5,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 25,
    width: '100%',
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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