import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray700: '#334155',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  blue600: '#2563eb',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  orange600: '#ea580c',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
  red100: '#fee2e2',
  red600: '#dc2626',
  yellow100: '#fef9c3',
  yellow600: '#ca8a04',
};

const AuditLogsPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getAllUsers, loading } = useData();
  
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [showLogModal, setShowLogModal] = useState(false);
  const [dateFilter, setDateFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [loadingData, setLoadingData] = useState(false);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    loadAuditData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [logs, searchQuery, dateFilter, userFilter, actionFilter]);

  const loadAuditData = async () => {
    if (loading) return;
    
    setLoadingData(true);
    try {
      // Load all users for filtering
      const allUsers = await getAllUsers();
      setUsers(allUsers);
      
      // Generate sample audit logs
      const sampleLogs = [
        { 
          id: 'log_001', 
          timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), 
          userId: 's001', 
          userName: 'John Student',
          action: 'LOGIN',
          resource: 'Student Dashboard',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
          status: 'SUCCESS',
          details: { loginMethod: 'email' }
        },
        { 
          id: 'log_002', 
          timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), 
          userId: 't001', 
          userName: 'Jane Teacher',
          action: 'GRADE_UPDATE',
          resource: 'Gradebook',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          status: 'SUCCESS',
          details: { studentId: 's001', courseId: 'c001', grade: 85, field: 'cat1' }
        },
        { 
          id: 'log_003', 
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), 
          userId: 'a001', 
          userName: 'Admin User',
          action: 'USER_CREATE',
          resource: 'User Management',
          ip: '192.168.1.102',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          status: 'SUCCESS',
          details: { newUserEmail: 'newuser@example.com', newUserRole: 'student' }
        },
        { 
          id: 'log_004', 
          timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), 
          userId: 's001', 
          userName: 'John Student',
          action: 'ASSIGNMENT_SUBMIT',
          resource: 'Assignments',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
          status: 'SUCCESS',
          details: { assignmentId: 'asg_001', courseId: 'c001', submissionDate: new Date().toISOString() }
        },
        { 
          id: 'log_005', 
          timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), 
          userId: 't001', 
          userName: 'Jane Teacher',
          action: 'ATTENDANCE_MARK',
          resource: 'Attendance',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          status: 'SUCCESS',
          details: { courseId: 'c001', date: '2024-01-15', markedStudents: 25 }
        },
        { 
          id: 'log_006', 
          timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), 
          userId: 'a001', 
          userName: 'Admin User',
          action: 'CONFIG_UPDATE',
          resource: 'System Settings',
          ip: '192.168.1.102',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          status: 'SUCCESS',
          details: { setting: 'email_notifications', oldValue: true, newValue: false }
        },
        { 
          id: 'log_007', 
          timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(), 
          userId: 's001', 
          userName: 'John Student',
          action: 'RESOURCE_ACCESS',
          resource: 'Study Resources',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
          status: 'SUCCESS',
          details: { resourceId: 'res_001', fileName: 'lecture_notes.pdf' }
        },
        { 
          id: 'log_008', 
          timestamp: new Date(Date.now() - 1000 * 60 * 300).toISOString(), 
          userId: 't001', 
          userName: 'Jane Teacher',
          action: 'REPORT_GENERATE',
          resource: 'Analytics',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          status: 'SUCCESS',
          details: { reportType: 'grade_distribution', dateRange: '2024-01-01_to_2024-01-31' }
        },
      ];
      
      setLogs(sampleLogs);
    } catch (error) {
      console.error('Error loading audit data:', error);
      Alert.alert('Error', 'Failed to load audit logs');
    } finally {
      setLoadingData(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...logs];
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(log => 
        log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.ip.includes(searchQuery)
      );
    }
    
    // Apply date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      let cutoffDate;
      
      switch (dateFilter) {
        case 'today':
          cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          cutoffDate = new Date(0); // No filter
      }
      
      filtered = filtered.filter(log => new Date(log.timestamp) >= cutoffDate);
    }
    
    // Apply user filter
    if (userFilter !== 'all') {
      filtered = filtered.filter(log => log.userId === userFilter);
    }
    
    // Apply action filter
    if (actionFilter !== 'all') {
      filtered = filtered.filter(log => log.action === actionFilter);
    }
    
    setFilteredLogs(filtered);
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'LOGIN':
      case 'LOGOUT':
        return COLORS.blue600;
      case 'GRADE_UPDATE':
      case 'ASSIGNMENT_SUBMIT':
      case 'ATTENDANCE_MARK':
        return COLORS.green600;
      case 'USER_CREATE':
      case 'USER_UPDATE':
      case 'USER_DELETE':
        return COLORS.purple600;
      case 'REPORT_GENERATE':
      case 'RESOURCE_ACCESS':
        return COLORS.orange600;
      case 'CONFIG_UPDATE':
        return COLORS.yellow600;
      default:
        return COLORS.gray600;
    }
  };

  const getStatusColor = (status) => {
    return status === 'SUCCESS' ? COLORS.green600 : COLORS.red600;
  };

  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const viewLogDetails = (log) => {
    setSelectedLog(log);
    setShowLogModal(true);
  };

  const exportLogs = () => {
    Alert.alert(
      'Export Audit Logs',
      'Export audit logs to CSV file?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            Alert.alert('Export Complete', 'Audit logs exported successfully!');
          },
        },
      ]
    );
  };

  const LogItem = ({ log }) => (
    <TouchableOpacity 
      style={styles.logItem}
      onPress={() => viewLogDetails(log)}
    >
      <View style={styles.logHeader}>
        <Text style={[styles.logAction, { color: getActionColor(log.action) }]}>{log.action}</Text>
        <Text style={styles.logTime}>{formatDateTime(log.timestamp)}</Text>
      </View>
      <Text style={styles.logUser}>{log.userName}</Text>
      <Text style={styles.logResource}>{log.resource}</Text>
      <View style={styles.logFooter}>
        <Text style={[styles.logStatus, { color: getStatusColor(log.status) }]}>{log.status}</Text>
        <Text style={styles.logIP}>{log.ip}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Audit Logs',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
          headerRight: () => (
            <TouchableOpacity onPress={exportLogs}>
              <Ionicons name="download-outline" size={24} color={COLORS.white} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Search and Filters */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray400} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search logs..."
            placeholderTextColor={COLORS.gray400}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Controls */}
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Date:</Text>
            <View style={styles.filterButtons}>
              {['all', 'today', 'week', 'month'].map(filter => (
                <TouchableOpacity
                  key={filter}
                  style={[styles.filterButton, dateFilter === filter && styles.activeFilterButton]}
                  onPress={() => setDateFilter(filter)}
                >
                  <Text style={[styles.filterButtonText, dateFilter === filter && styles.activeFilterButtonText]}>
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>User:</Text>
            <View style={styles.filterButtons}>
              <TouchableOpacity
                style={[styles.filterButton, userFilter === 'all' && styles.activeFilterButton]}
                onPress={() => setUserFilter('all')}
              >
                <Text style={[styles.filterButtonText, userFilter === 'all' && styles.activeFilterButtonText]}>All</Text>
              </TouchableOpacity>
              {users.slice(0, 3).map(user => (
                <TouchableOpacity
                  key={user.id}
                  style={[styles.filterButton, userFilter === user.id && styles.activeFilterButton]}
                  onPress={() => setUserFilter(user.id)}
                >
                  <Text style={[styles.filterButtonText, userFilter === user.id && styles.activeFilterButtonText]}>
                    {user.name.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Action:</Text>
            <View style={styles.filterButtons}>
              <TouchableOpacity
                style={[styles.filterButton, actionFilter === 'all' && styles.activeFilterButton]}
                onPress={() => setActionFilter('all')}
              >
                <Text style={[styles.filterButtonText, actionFilter === 'all' && styles.activeFilterButtonText]}>All</Text>
              </TouchableOpacity>
              {['LOGIN', 'GRADE_UPDATE', 'USER_CREATE'].map(action => (
                <TouchableOpacity
                  key={action}
                  style={[styles.filterButton, actionFilter === action && styles.activeFilterButton]}
                  onPress={() => setActionFilter(action)}
                >
                  <Text style={[styles.filterButtonText, actionFilter === action && styles.activeFilterButtonText]}>
                    {action}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Stats Summary */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="document-text-outline" size={24} color={COLORS.blue600} />
            <Text style={styles.statValue}>{filteredLogs.length}</Text>
            <Text style={styles.statLabel}>Total Logs</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.green600} />
            <Text style={styles.statValue}>{filteredLogs.filter(log => log.status === 'SUCCESS').length}</Text>
            <Text style={styles.statLabel}>Successful</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="alert-circle-outline" size={24} color={COLORS.red600} />
            <Text style={styles.statValue}>{filteredLogs.filter(log => log.status === 'FAILED').length}</Text>
            <Text style={styles.statLabel}>Failed</Text>
          </View>
        </View>

        {/* Logs List */}
        <Text style={styles.sectionTitle}>Audit Trail ({filteredLogs.length} entries)</Text>
        {filteredLogs.length > 0 ? (
          <View style={styles.logsList}>
            {filteredLogs.map(log => (
              <LogItem key={log.id} log={log} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={COLORS.gray400} />
            <Text style={styles.emptyText}>No audit logs found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
          </View>
        )}
      </ScrollView>

      {/* Log Details Modal */}
      {selectedLog && (
        <Modal
          visible={showLogModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowLogModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Log Details</Text>
                <TouchableOpacity onPress={() => setShowLogModal(false)}>
                  <Ionicons name="close" size={28} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>

              <ScrollView>
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Basic Information</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Log ID:</Text>
                    <Text style={styles.infoValue}>{selectedLog.id}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Timestamp:</Text>
                    <Text style={styles.infoValue}>{formatDateTime(selectedLog.timestamp)}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>User:</Text>
                    <Text style={styles.infoValue}>{selectedLog.userName} ({selectedLog.userId})</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Action:</Text>
                    <Text style={[styles.infoValue, { color: getActionColor(selectedLog.action) }]}>{selectedLog.action}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Resource:</Text>
                    <Text style={styles.infoValue}>{selectedLog.resource}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Status:</Text>
                    <Text style={[styles.infoValue, { color: getStatusColor(selectedLog.status) }]}>{selectedLog.status}</Text>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Technical Information</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>IP Address:</Text>
                    <Text style={styles.infoValue}>{selectedLog.ip}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>User Agent:</Text>
                    <Text style={styles.infoValue}>{selectedLog.userAgent}</Text>
                  </View>
                </View>

                {selectedLog.details && Object.keys(selectedLog.details).length > 0 && (
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Action Details</Text>
                    {Object.entries(selectedLog.details).map(([key, value]) => (
                      <View key={key} style={styles.infoRow}>
                        <Text style={styles.infoLabel}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</Text>
                        <Text style={styles.infoValue}>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: COLORS.blue600 }]}
                  onPress={() => {
                    // Copy log details to clipboard functionality would go here
                    Alert.alert('Copied', 'Log details copied to clipboard');
                  }}
                >
                  <Ionicons name="copy-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Copy Details</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.gray900,
  },
  filterContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  filterRow: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterButton: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  activeFilterButton: {
    backgroundColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: 12,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  activeFilterButtonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
  },
  logsList: {
    gap: 12,
  },
  logItem: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logAction: {
    fontSize: 14,
    fontWeight: '600',
  },
  logTime: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  logUser: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  logResource: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  logFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  logIP: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray600,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray400,
    marginTop: 4,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.gray600,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
    textAlign: 'right',
    flex: 1,
  },
  actionButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default AuditLogsPage;