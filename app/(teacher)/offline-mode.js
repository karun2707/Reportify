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
               type === 'assignment' ? 'clipboard' :
               type === 'gradebook' ? 'bar-chart' :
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

const CourseSummary = ({ course, students, assignments }) => (
  <View style={styles.courseSummary}>
    <Text style={styles.courseTitle}>{course}</Text>
    <View style={styles.courseStats}>
      <View style={styles.statItem}>
        <Ionicons name="people" size={16} color={COLORS.gray600} />
        <Text style={styles.statText}>{students} students</Text>
      </View>
      <View style={styles.statItem}>
        <Ionicons name="document-text" size={16} color={COLORS.gray600} />
        <Text style={styles.statText}>{assignments} assignments</Text>
      </View>
    </View>
  </View>
);

export default function OfflineModeScreen() {
  const [isOffline, setIsOffline] = useState(true);
  const [availableResources, setAvailableResources] = useState([
    { id: '1', title: 'Mathematics Lecture Slides', type: 'pdf', size: '4.2 MB', lastUpdated: '2 hours ago', downloaded: true },
    { id: '2', title: 'Physics Lab Instructions', type: 'pdf', size: '3.1 MB', lastUpdated: '1 day ago', downloaded: false },
    { id: '3', title: 'Chemistry Syllabus', type: 'pdf', size: '1.8 MB', lastUpdated: '3 days ago', downloaded: true },
    { id: '4', title: 'History Documentary', type: 'video', size: '25.4 MB', lastUpdated: '5 days ago', downloaded: false },
    { id: '5', title: 'Gradebook Template', type: 'gradebook', size: '0.5 MB', lastUpdated: '1 week ago', downloaded: true },
    { id: '6', title: 'Assignment Rubric', type: 'assignment', size: '1.2 MB', lastUpdated: '2 weeks ago', downloaded: false },
  ]);
  
  const [syncItems, setSyncItems] = useState([
    { id: '1', title: 'Grades', status: 'Synced', synced: true },
    { id: '2', title: 'Attendance', status: 'Synced', synced: true },
    { id: '3', title: 'Assignments', status: 'Pending sync', synced: false },
    { id: '4', title: 'Student Notes', status: 'Synced', synced: true },
  ]);
  
  const [courses, setCourses] = useState([
    { id: '1', name: 'Advanced Mathematics', students: 35, assignments: 12 },
    { id: '2', name: 'Physics Fundamentals', students: 42, assignments: 8 },
    { id: '3', name: 'Chemistry Principles', students: 28, assignments: 10 },
  ]);
  
  const [storageStats, setStorageStats] = useState({
    used: 256.7,
    total: 1000,
    available: 743.3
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

  const handleCreateOfflineAssignment = () => {
    Alert.alert(
      'Create Offline Assignment',
      'You can create assignments while offline. They will be synced when you reconnect.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Teacher Offline Mode</Text>
        <Text style={styles.headerSubtitle}>Access resources and manage classes offline</Text>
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
                ? 'You can access downloaded content offline' 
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
        <Text style={styles.sectionTitle}>My Courses</Text>
        
        {courses.map(course => (
          <CourseSummary 
            key={course.id}
            course={course.name}
            students={course.students}
            assignments={course.assignments}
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
            <Text style={styles.emptySubtitle}>Download resources to access them offline</Text>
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
        
        <TouchableOpacity style={styles.secondaryButton} onPress={handleCreateOfflineAssignment}>
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Create Offline</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.clearButton} onPress={handleClearDownloads}>
          <Ionicons name="trash" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Clear Downloads</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>Teacher Offline Mode Tips</Text>
        <Text style={styles.helpText}>• Download course materials and resources when connected to WiFi</Text>
        <Text style={styles.helpText}>• Grades and attendance will sync when you reconnect</Text>
        <Text style={styles.helpText}>• You can create assignments offline that will sync later</Text>
        <Text style={styles.helpText}>• Student submissions will be queued for processing</Text>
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
  courseSummary: {
    backgroundColor: COLORS.gray50,
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 6,
  },
  courseStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: COLORS.gray600,
    marginLeft: 4,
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
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 25,
    flex: 1,
    marginLeft: 5,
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