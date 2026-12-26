import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    priority: 'medium',
    recipients: 'all'
  });

  // Mock data for notifications
  const mockNotifications = [
    {
      id: '1',
      title: 'System Maintenance',
      message: 'Scheduled maintenance tonight from 2 AM to 4 AM',
      type: 'system',
      priority: 'high',
      timestamp: new Date('2024-01-15T10:30:00'),
      read: false,
      sender: 'System Admin',
      recipients: 'All Users'
    },
    {
      id: '2',
      title: 'New Course Available',
      message: 'Introduction to Data Science is now available',
      type: 'course',
      priority: 'medium',
      timestamp: new Date('2024-01-14T15:45:00'),
      read: true,
      sender: 'Academic Office',
      recipients: 'Students'
    },
    {
      id: '3',
      title: 'Grade Updates',
      message: 'Midterm grades have been posted for CS101',
      type: 'grade',
      priority: 'high',
      timestamp: new Date('2024-01-14T09:15:00'),
      read: false,
      sender: 'Professor Smith',
      recipients: 'CS101 Students'
    },
    {
      id: '4',
      title: 'Attendance Reminder',
      message: 'Low attendance alert for Math201 class',
      type: 'attendance',
      priority: 'medium',
      timestamp: new Date('2024-01-13T16:20:00'),
      read: true,
      sender: 'Admin Office',
      recipients: 'Instructors'
    },
    {
      id: '5',
      title: 'Payment Due',
      message: 'Tuition payment deadline is approaching',
      type: 'payment',
      priority: 'high',
      timestamp: new Date('2024-01-12T11:30:00'),
      read: false,
      sender: 'Finance Department',
      recipients: 'Students'
    }
  ];

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    filterNotifications();
  }, [notifications, filterType, searchQuery]);

  const loadNotifications = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setNotifications(mockNotifications);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const filterNotifications = () => {
    let filtered = [...notifications];
    
    if (filterType !== 'all') {
      filtered = filtered.filter(notification => notification.type === filterType);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(notification => 
        notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.message.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredNotifications(filtered);
  };

  const handleSendNotification = async () => {
    if (!newNotification.title || !newNotification.message) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const notification = {
      id: (notifications.length + 1).toString(),
      ...newNotification,
      timestamp: new Date(),
      read: false,
      sender: 'Admin',
      recipients: newNotification.recipients === 'all' ? 'All Users' : newNotification.recipients
    };

    setNotifications([notification, ...notifications]);
    setShowCreateModal(false);
    setNewNotification({ title: '', message: '', priority: 'medium', recipients: 'all' });
    
    Alert.alert('Success', 'Notification sent successfully');
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notification => 
      notification.id === id ? { ...notification, read: true } : notification
    ));
  };

  const markAsUnread = (id) => {
    setNotifications(notifications.map(notification => 
      notification.id === id ? { ...notification, read: false } : notification
    ));
  };

  const deleteNotification = (id) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            setNotifications(notifications.filter(notification => notification.id !== id));
          }
        }
      ]
    );
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return COLORS.red600;
      case 'medium': return COLORS.orange600;
      case 'low': return COLORS.green600;
      default: return COLORS.gray600;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'system': return 'desktop-outline';
      case 'course': return 'book-outline';
      case 'grade': return 'school-outline';
      case 'attendance': return 'calendar-outline';
      case 'payment': return 'card-outline';
      default: return 'notifications-outline';
    }
  };

  const NotificationItem = ({ item }) => (
    <TouchableOpacity 
      style={[
        styles.notificationItem,
        !item.read && styles.unreadNotification
      ]}
      onPress={() => setSelectedNotification(item)}
    >
      <View style={styles.notificationHeader}>
        <View style={styles.notificationType}>
          <Ionicons name={getTypeIcon(item.type)} size={20} color={getPriorityColor(item.priority)} />
          <Text style={styles.notificationTitle}>{item.title}</Text>
        </View>
        <View style={styles.notificationActions}>
          <Text style={[styles.notificationPriority, { color: getPriorityColor(item.priority) }]}>
            {item.priority.toUpperCase()}
          </Text>
          <Text style={styles.notificationTime}>
            {item.timestamp.toLocaleDateString()}
          </Text>
        </View>
      </View>
      
      <Text style={styles.notificationMessage} numberOfLines={2}>
        {item.message}
      </Text>
      
      <View style={styles.notificationFooter}>
        <Text style={styles.notificationSender}>From: {item.sender}</Text>
        <Text style={styles.notificationRecipients}>To: {item.recipients}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading notifications...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications Center</Text>
        <Text style={styles.headerSubtitle}>Manage system and user notifications</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="notifications-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{notifications.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="mail-unread-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>
              {notifications.filter(n => !n.read).length}
            </Text>
            <Text style={styles.statLabel}>Unread</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-done-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>
              {notifications.filter(n => n.read).length}
            </Text>
            <Text style={styles.statLabel}>Read</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notifications..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterContainer}>
          <Text style={styles.filterLabel}>Filter:</Text>
          <View style={styles.filterButtons}>
            {['all', 'system', 'course', 'grade', 'attendance', 'payment'].map((type) => (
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
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>Send Notification</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      <FlatList
        data={filteredNotifications}
        renderItem={({ item }) => <NotificationItem item={item} />}
        keyExtractor={(item) => item.id}
        style={styles.notificationsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No notifications found</Text>
            <Text style={styles.emptyStateSubtext}>Try adjusting your filters or search criteria</Text>
          </View>
        }
      />

      {/* Notification Detail Modal */}
      <Modal
        visible={!!selectedNotification}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Notification Details</Text>
            <TouchableOpacity
              onPress={() => setSelectedNotification(null)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedNotification && (
            <View style={styles.modalContent}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Title:</Text>
                <Text style={styles.detailValue}>{selectedNotification.title}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Message:</Text>
                <Text style={styles.detailValue}>{selectedNotification.message}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Type:</Text>
                <Text style={styles.detailValue}>{selectedNotification.type}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Priority:</Text>
                <Text style={[styles.detailValue, { color: getPriorityColor(selectedNotification.priority) }]}>
                  {selectedNotification.priority}
                </Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Sent By:</Text>
                <Text style={styles.detailValue}>{selectedNotification.sender}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Sent To:</Text>
                <Text style={styles.detailValue}>{selectedNotification.recipients}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Date:</Text>
                <Text style={styles.detailValue}>{selectedNotification.timestamp.toLocaleString()}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Status:</Text>
                <Text style={styles.detailValue}>{selectedNotification.read ? 'Read' : 'Unread'}</Text>
              </View>
              
              <View style={styles.modalActions}>
                {!selectedNotification.read ? (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.markReadButton]}
                    onPress={() => {
                      markAsRead(selectedNotification.id);
                      setSelectedNotification({ ...selectedNotification, read: true });
                    }}
                  >
                    <Text style={styles.actionButtonText}>Mark as Read</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.markUnreadButton]}
                    onPress={() => {
                      markAsUnread(selectedNotification.id);
                      setSelectedNotification({ ...selectedNotification, read: false });
                    }}
                  >
                    <Text style={styles.actionButtonText}>Mark as Unread</Text>
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => {
                    deleteNotification(selectedNotification.id);
                    setSelectedNotification(null);
                  }}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* Create Notification Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Send New Notification</Text>
            <TouchableOpacity
              onPress={() => setShowCreateModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.createForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter notification title"
                value={newNotification.title}
                onChangeText={(text) => setNewNotification({...newNotification, title: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Message *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter notification message"
                multiline
                numberOfLines={4}
                value={newNotification.message}
                onChangeText={(text) => setNewNotification({...newNotification, message: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Priority</Text>
              <View style={styles.pickerContainer}>
                {['low', 'medium', 'high'].map((priority) => (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.pickerOption,
                      newNotification.priority === priority && styles.selectedPickerOption
                    ]}
                    onPress={() => setNewNotification({...newNotification, priority})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      newNotification.priority === priority && styles.selectedPickerOptionText
                    ]}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Recipients</Text>
              <View style={styles.pickerContainer}>
                {['all', 'students', 'instructors', 'admins'].map((recipient) => (
                  <TouchableOpacity
                    key={recipient}
                    style={[
                      styles.pickerOption,
                      newNotification.recipients === recipient && styles.selectedPickerOption
                    ]}
                    onPress={() => setNewNotification({...newNotification, recipients: recipient})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      newNotification.recipients === recipient && styles.selectedPickerOptionText
                    ]}>
                      {recipient.charAt(0).toUpperCase() + recipient.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.sendButton]}
                onPress={handleSendNotification}
              >
                <Text style={styles.actionButtonText}>Send Notification</Text>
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
  controlsContainer: {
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
  filterContainer: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  notificationsList: {
    flex: 1,
  },
  notificationItem: {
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
  unreadNotification: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  notificationType: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 8,
  },
  notificationActions: {
    alignItems: 'flex-end',
  },
  notificationPriority: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  notificationTime: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  notificationMessage: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: 8,
  },
  notificationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  notificationSender: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  notificationRecipients: {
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
  detailRow: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  detailValue: {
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
  markReadButton: {
    backgroundColor: COLORS.green600,
  },
  markUnreadButton: {
    backgroundColor: COLORS.orange600,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
  },
  cancelButton: {
    backgroundColor: COLORS.gray500,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  createForm: {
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
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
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
});

export default NotificationsPage;