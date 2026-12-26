import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const UserActivityPage = () => {
  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterUser, setFilterUser] = useState('all');
  const [dateRange, setDateRange] = useState('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportFormat, setExportFormat] = useState('csv');

  // Mock data for user activities
  const mockActivities = [
    {
      id: '1',
      userId: 'U001',
      userName: 'John Doe',
      action: 'login',
      resource: 'Dashboard',
      ip: '192.168.1.100',
      userAgent: 'Mozilla/5.0 Chrome/91.0',
      timestamp: new Date('2024-01-15T10:30:00'),
      duration: '2h 30m',
      status: 'success',
      role: 'student'
    },
    {
      id: '2',
      userId: 'U002',
      userName: 'Jane Smith',
      action: 'view',
      resource: 'Course: CS101',
      ip: '192.168.1.101',
      userAgent: 'Mozilla/5.0 Safari/14.1',
      timestamp: new Date('2024-01-15T09:45:00'),
      duration: '1h 15m',
      status: 'success',
      role: 'instructor'
    },
    {
      id: '3',
      userId: 'U003',
      userName: 'Robert Johnson',
      action: 'create',
      resource: 'Assignment: Homework 3',
      ip: '192.168.1.102',
      userAgent: 'Mozilla/5.0 Firefox/89.0',
      timestamp: new Date('2024-01-15T08:20:00'),
      duration: '45m',
      status: 'success',
      role: 'instructor'
    },
    {
      id: '4',
      userId: 'U004',
      userName: 'Emily Davis',
      action: 'download',
      resource: 'Document: Syllabus.pdf',
      ip: '192.168.1.103',
      userAgent: 'Mozilla/5.0 Edge/91.0',
      timestamp: new Date('2024-01-15T07:15:00'),
      duration: '10m',
      status: 'success',
      role: 'student'
    },
    {
      id: '5',
      userId: 'U005',
      userName: 'Michael Wilson',
      action: 'login',
      resource: 'Admin Panel',
      ip: '192.168.1.104',
      userAgent: 'Mozilla/5.0 Chrome/91.0',
      timestamp: new Date('2024-01-15T06:30:00'),
      duration: '5h 45m',
      status: 'success',
      role: 'admin'
    },
    {
      id: '6',
      userId: 'U006',
      userName: 'Sarah Brown',
      action: 'failed_login',
      resource: 'Login Attempt',
      ip: '203.0.113.10',
      userAgent: 'Mozilla/5.0 Bot/1.0',
      timestamp: new Date('2024-01-15T05:45:00'),
      duration: '0m',
      status: 'failed',
      role: 'unknown'
    },
    {
      id: '7',
      userId: 'U007',
      userName: 'David Miller',
      action: 'update',
      resource: 'Profile Settings',
      ip: '192.168.1.105',
      userAgent: 'Mozilla/5.0 Chrome/91.0',
      timestamp: new Date('2024-01-14T22:30:00'),
      duration: '5m',
      status: 'success',
      role: 'student'
    },
    {
      id: '8',
      userId: 'U008',
      userName: 'Lisa Anderson',
      action: 'delete',
      resource: 'Course: Math201',
      ip: '192.168.1.106',
      userAgent: 'Mozilla/5.0 Safari/14.1',
      timestamp: new Date('2024-01-14T20:15:00'),
      duration: '2m',
      status: 'success',
      role: 'instructor'
    }
  ];

  const users = [
    { id: 'all', name: 'All Users' },
    { id: 'U001', name: 'John Doe' },
    { id: 'U002', name: 'Jane Smith' },
    { id: 'U003', name: 'Robert Johnson' },
    { id: 'U004', name: 'Emily Davis' },
    { id: 'U005', name: 'Michael Wilson' },
    { id: 'U006', name: 'Sarah Brown' },
    { id: 'U007', name: 'David Miller' },
    { id: 'U008', name: 'Lisa Anderson' }
  ];

  useEffect(() => {
    loadActivities();
  }, []);

  useEffect(() => {
    filterActivities();
  }, [activities, filterType, filterUser, dateRange, searchQuery]);

  const loadActivities = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setActivities(mockActivities);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  };

  const filterActivities = () => {
    let filtered = [...activities];
    
    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(activity => activity.action === filterType);
    }
    
    // Filter by user
    if (filterUser !== 'all') {
      filtered = filtered.filter(activity => activity.userId === filterUser);
    }
    
    // Filter by date range
    const now = new Date();
    if (dateRange === 'today') {
      filtered = filtered.filter(activity => 
        activity.timestamp.toDateString() === now.toDateString()
      );
    } else if (dateRange === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(activity => activity.timestamp >= weekAgo);
    } else if (dateRange === 'month') {
      const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      filtered = filtered.filter(activity => activity.timestamp >= monthAgo);
    }
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(activity => 
        activity.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.ip.includes(searchQuery)
      );
    }
    
    setFilteredActivities(filtered);
  };

  const exportActivities = () => {
    // Simulate export functionality
    Alert.alert('Export Successful', `Activities exported in ${exportFormat.toUpperCase()} format`);
    setShowExportModal(false);
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return COLORS.red600;
      case 'instructor': return COLORS.blue600;
      case 'student': return COLORS.green600;
      default: return COLORS.gray600;
    }
  };

  const getStatusColor = (status) => {
    return status === 'success' ? COLORS.green600 : COLORS.red600;
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'login': return 'log-in-outline';
      case 'logout': return 'log-out-outline';
      case 'view': return 'eye-outline';
      case 'create': return 'add-circle-outline';
      case 'update': return 'create-outline';
      case 'delete': return 'trash-outline';
      case 'download': return 'download-outline';
      case 'failed_login': return 'alert-circle-outline';
      default: return 'help-circle-outline';
    }
  };

  const ActivityItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.activityItem}
      onPress={() => setSelectedActivity(item)}
    >
      <View style={styles.activityHeader}>
        <View style={styles.activityType}>
          <Ionicons name={getActionIcon(item.action)} size={20} color={getStatusColor(item.status)} />
          <Text style={styles.activityAction}>{item.action.replace('_', ' ')}</Text>
        </View>
        <View style={styles.activityTime}>
          <Text style={styles.activityTimestamp}>
            {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
      
      <View style={styles.activityDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>User:</Text>
          <Text style={styles.detailValue}>{item.userName}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Resource:</Text>
          <Text style={styles.detailValue}>{item.resource}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>IP:</Text>
          <Text style={styles.detailValue}>{item.ip}</Text>
        </View>
      </View>
      
      <View style={styles.activityFooter}>
        <View style={[styles.roleBadge, { borderColor: getRoleColor(item.role) }]}>
          <Text style={[styles.roleText, { color: getRoleColor(item.role) }]}>{item.role}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
        <Text style={styles.duration}>{item.duration}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading user activities...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>User Activity Monitor</Text>
        <Text style={styles.headerSubtitle}>Track and monitor user activities across the platform</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="people-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{activities.length}</Text>
            <Text style={styles.statLabel}>Total Activities</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>
              {activities.filter(a => a.status === 'success').length}
            </Text>
            <Text style={styles.statLabel}>Successful</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="warning-outline" size={24} color={COLORS.red600} />
          <View>
            <Text style={styles.statValue}>
              {activities.filter(a => a.status === 'failed').length}
            </Text>
            <Text style={styles.statLabel}>Failed</Text>
          </View>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by user, resource, or IP..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterRow}>
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Type:</Text>
            <View style={styles.pickerContainer}>
              {['all', 'login', 'view', 'create', 'update', 'delete', 'download', 'failed_login'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.filterButton,
                    filterType === type && styles.activeFilterButton
                  ]}
                  onPress={() => setFilterType(type)}
                >
                  <Text style={[
                    styles.filterButtonText,
                    filterType === type && styles.activeFilterButtonText
                  ]}>
                    {type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>User:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.userPicker}>
              {users.map(user => (
                <TouchableOpacity
                  key={user.id}
                  style={[
                    styles.filterButton,
                    filterUser === user.id && styles.activeFilterButton
                  ]}
                  onPress={() => setFilterUser(user.id)}
                >
                  <Text style={[
                    styles.filterButtonText,
                    filterUser === user.id && styles.activeFilterButtonText
                  ]}>
                    {user.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
        
        <View style={styles.dateRangeContainer}>
          <Text style={styles.filterLabel}>Date Range:</Text>
          <View style={styles.dateRangeButtons}>
            {['today', 'week', 'month'].map(range => (
              <TouchableOpacity
                key={range}
                style={[
                  styles.dateRangeButton,
                  dateRange === range && styles.activeDateRangeButton
                ]}
                onPress={() => setDateRange(range)}
              >
                <Text style={[
                  styles.dateRangeText,
                  dateRange === range && styles.activeDateRangeText
                ]}>
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Export Button */}
      <TouchableOpacity
        style={styles.exportButton}
        onPress={() => setShowExportModal(true)}
      >
        <Ionicons name="download-outline" size={20} color="white" />
        <Text style={styles.exportButtonText}>Export Activities</Text>
      </TouchableOpacity>

      {/* Activities List */}
      <FlatList
        data={filteredActivities}
        renderItem={({ item }) => <ActivityItem item={item} />}
        keyExtractor={(item) => item.id}
        style={styles.activitiesList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="list-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No activities found</Text>
            <Text style={styles.emptyStateSubtext}>Try adjusting your filters or search criteria</Text>
          </View>
        }
      />

      {/* Activity Detail Modal */}
      <Modal
        visible={!!selectedActivity}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Activity Details</Text>
            <TouchableOpacity
              onPress={() => setSelectedActivity(null)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedActivity && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Activity Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>User ID:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.userId}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>User Name:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.userName}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Role:</Text>
                  <View style={[styles.roleBadge, { borderColor: getRoleColor(selectedActivity.role) }]}>
                    <Text style={[styles.roleText, { color: getRoleColor(selectedActivity.role) }]}>{selectedActivity.role}</Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Action:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.action.replace('_', ' ')}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Resource:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.resource}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedActivity.status) }]}>
                    <Text style={styles.statusText}>{selectedActivity.status}</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Technical Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>IP Address:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.ip}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>User Agent:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.userAgent}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Duration:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.duration}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Timestamp:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.timestamp.toLocaleString()}</Text>
                </View>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Export Modal */}
      <Modal
        visible={showExportModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Export Activities</Text>
            <TouchableOpacity
              onPress={() => setShowExportModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.exportForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Export Format</Text>
              <View style={styles.pickerContainer}>
                {['csv', 'excel', 'pdf', 'json'].map(format => (
                  <TouchableOpacity
                    key={format}
                    style={[
                      styles.pickerOption,
                      exportFormat === format && styles.selectedPickerOption
                    ]}
                    onPress={() => setExportFormat(format)}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      exportFormat === format && styles.selectedPickerOptionText
                    ]}>
                      {format.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date Range</Text>
              <View style={styles.pickerContainer}>
                {['today', 'week', 'month', 'custom'].map(range => (
                  <TouchableOpacity
                    key={range}
                    style={[
                      styles.pickerOption,
                      dateRange === range && styles.selectedPickerOption
                    ]}
                    onPress={() => setDateRange(range)}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      dateRange === range && styles.selectedPickerOptionText
                    ]}>
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => setShowExportModal(false)}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.exportButtonModal]}
                onPress={exportActivities}
              >
                <Text style={styles.actionButtonText}>Export</Text>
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
  filtersContainer: {
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  filterRow: {
    marginBottom: 12,
  },
  filterGroup: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  userPicker: {
    maxHeight: 60,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    marginBottom: 8,
  },
  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: 12,
    color: COLORS.text,
  },
  activeFilterButtonText: {
    color: 'white',
  },
  dateRangeContainer: {
    marginBottom: 12,
  },
  dateRangeButtons: {
    flexDirection: 'row',
  },
  dateRangeButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    alignItems: 'center',
  },
  activeDateRangeButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dateRangeText: {
    fontSize: 14,
    color: COLORS.text,
  },
  activeDateRangeText: {
    color: 'white',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  exportButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  activitiesList: {
    flex: 1,
  },
  activityItem: {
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
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  activityType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityAction: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 8,
  },
  activityTime: {
    alignItems: 'flex-end',
  },
  activityTimestamp: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  activityDetails: {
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
  activityFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roleBadge: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  duration: {
    fontSize: 12,
    color: COLORS.gray600,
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
  modalContent: {
    flex: 1,
    padding: 16,
  },
  detailSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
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
  exportButtonModal: {
    backgroundColor: COLORS.primary,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  exportForm: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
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
});

export default UserActivityPage;