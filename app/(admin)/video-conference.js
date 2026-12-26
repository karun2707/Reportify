import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const VideoConference = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [currentMeeting, setCurrentMeeting] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [filter, setFilter] = useState('all');

  // Mock data for video conferences
  useEffect(() => {
    const mockMeetings = [
      {
        id: '1',
        title: 'Mathematics Class Session',
        host: 'John Smith',
        hostId: 't001',
        startTime: new Date(Date.now() - 3600000),
        endTime: new Date(Date.now() + 3600000),
        duration: 60,
        participants: 24,
        maxParticipants: 30,
        status: 'live',
        type: 'class',
        courseId: 'MATH101',
        courseName: 'Algebra II',
        roomId: 'math-class-room',
        password: 'math123',
        description: 'Weekly mathematics class session covering quadratic equations.',
        recordingEnabled: true,
        waitingRoom: false,
        institutionId: 'inst001',
        attendees: [
          { id: 's1', name: 'Emma Johnson', joined: true, joinTime: new Date(Date.now() - 1800000) },
          { id: 's2', name: 'Michael Chen', joined: true, joinTime: new Date(Date.now() - 1200000) },
          { id: 's3', name: 'Sophia Rodriguez', joined: false, joinTime: null }
        ],
        avgEngagement: 85,
        bandwidthUsed: '2.4 GB'
      },
      {
        id: '2',
        title: 'Staff Meeting - Q4 Planning',
        host: 'Admin User',
        hostId: 'a001',
        startTime: new Date(Date.now() - 7200000),
        endTime: new Date(Date.now() - 3600000),
        duration: 60,
        participants: 15,
        maxParticipants: 20,
        status: 'ended',
        type: 'staff-meeting',
        courseId: null,
        courseName: null,
        roomId: 'staff-meeting-room',
        password: 'staff456',
        description: 'Quarterly planning meeting for staff.',
        recordingEnabled: true,
        waitingRoom: false,
        institutionId: 'inst001',
        attendees: [
          { id: 't1', name: 'John Smith', joined: true, joinTime: new Date(Date.now() - 7200000) },
          { id: 't2', name: 'Sarah Johnson', joined: true, joinTime: new Date(Date.now() - 7100000) }
        ],
        avgEngagement: 78,
        bandwidthUsed: '1.8 GB'
      },
      {
        id: '3',
        title: 'Science Lab Session',
        host: 'Dr. Sarah Johnson',
        hostId: 't002',
        startTime: new Date(Date.now() + 7200000),
        endTime: new Date(Date.now() + 10800000),
        duration: 60,
        participants: 18,
        maxParticipants: 25,
        status: 'scheduled',
        type: 'lab',
        courseId: 'SCI201',
        courseName: 'Biology',
        roomId: 'science-lab-room',
        password: 'science456',
        description: 'Virtual lab session for cellular biology experiments.',
        recordingEnabled: true,
        waitingRoom: false,
        institutionId: 'inst001',
        attendees: [
          { id: 's4', name: 'David Wilson', joined: false, joinTime: null },
          { id: 's5', name: 'Olivia Davis', joined: false, joinTime: null }
        ],
        avgEngagement: 0,
        bandwidthUsed: '0 GB'
      },
      {
        id: '4',
        title: 'Parent Conference - Emma Johnson',
        host: 'John Smith',
        hostId: 't001',
        startTime: new Date(Date.now() - 10800000),
        endTime: new Date(Date.now() - 9000000),
        duration: 30,
        participants: 2,
        maxParticipants: 4,
        status: 'ended',
        type: 'parent-conference',
        courseId: null,
        courseName: null,
        roomId: 'parent-conf-room',
        password: 'parent123',
        description: 'Parent-teacher conference for Emma Johnson.',
        recordingEnabled: false,
        waitingRoom: false,
        institutionId: 'inst001',
        attendees: [
          { id: 'p1', name: 'Sarah Johnson', joined: true, joinTime: new Date(Date.now() - 10800000) },
          { id: 't1', name: 'John Smith', joined: true, joinTime: new Date(Date.now() - 10800000) }
        ],
        avgEngagement: 92,
        bandwidthUsed: '0.5 GB'
      }
    ];

    setMeetings(mockMeetings);
    setLoading(false);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const filteredMeetings = meetings.filter(meeting => {
    const matchesStatus = filter === 'all' || meeting.status === filter;
    const matchesType = activeTab === 'all' || 
                       (activeTab === 'classes' && meeting.type === 'class') ||
                       (activeTab === 'meetings' && meeting.type !== 'class');
    return matchesStatus && matchesType;
  });

  const getMeetingAnalytics = (meetingId) => {
    const meeting = meetings.find(m => m.id === meetingId);
    if (!meeting) return null;

    return {
      title: meeting.title,
      totalParticipants: meeting.participants,
      peakParticipants: meeting.maxParticipants,
      duration: meeting.duration,
      avgEngagement: meeting.avgEngagement,
      bandwidthUsed: meeting.bandwidthUsed,
      recordingViews: meeting.recordingEnabled ? 45 : 0,
      feedbackScore: meeting.status === 'ended' ? 4.2 : null
    };
  };

  const endMeeting = (meetingId) => {
    Alert.alert(
      'End Meeting',
      'Are you sure you want to end this meeting?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Meeting',
          style: 'destructive',
          onPress: () => {
            // Update meeting status to ended
            setMeetings(prev => prev.map(m => 
              m.id === meetingId ? { ...m, status: 'ended' } : m
            ));
          }
        }
      ]
    );
  };

  const deleteMeeting = (meetingId) => {
    Alert.alert(
      'Delete Meeting',
      'Are you sure you want to delete this meeting?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setMeetings(prev => prev.filter(m => m.id !== meetingId));
          }
        }
      ]
    );
  };

  const MeetingItem = ({ item }) => (
    <View style={styles.meetingItem}>
      <View style={styles.meetingHeader}>
        <View style={styles.meetingTypeInfo}>
          <View style={[styles.typeBadge, { backgroundColor: getTypeColor(item.type) }]}>
            <Text style={styles.typeText}>{getTypeLabel(item.type)}</Text>
          </View>
          <Text style={styles.meetingTitle}>{item.title}</Text>
        </View>
        
        {item.status === 'live' && (
          <View style={styles.liveBadge}>
            <View style={styles.liveIndicator} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        )}
      </View>
      
      <Text style={styles.hostText}>Host: {item.host} ({item.hostId})</Text>
      <Text style={styles.courseText}>{item.courseName || 'General'} ({item.courseId || 'N/A'})</Text>
      
      <View style={styles.meetingDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>
            {item.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
            {item.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="people-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.participants}/{item.maxParticipants}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Ionicons name="timer-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.detailText}>{item.duration} min</Text>
        </View>
      </View>
      
      <View style={styles.analyticsRow}>
        <View style={styles.analyticsItem}>
          <Ionicons name="stats-chart-outline" size={14} color={COLORS.blue600} />
          <Text style={styles.analyticsText}>{item.avgEngagement}% Eng</Text>
        </View>
        
        <View style={styles.analyticsItem}>
          <Ionicons name="cloud-download-outline" size={14} color={COLORS.green600} />
          <Text style={styles.analyticsText}>{item.bandwidthUsed}</Text>
        </View>
      </View>
      
      <Text style={styles.meetingDescription}>{item.description}</Text>
      
      <View style={styles.meetingActions}>
        {item.status === 'live' && (
          <TouchableOpacity
            style={styles.endButton}
            onPress={() => endMeeting(item.id)}
          >
            <Ionicons name="stop-outline" size={16} color={COLORS.white} />
            <Text style={styles.endButtonText}>End</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={styles.analyticsButton}
          onPress={() => {
            setCurrentMeeting(item);
            setShowAnalyticsModal(true);
          }}
        >
          <Ionicons name="analytics-outline" size={16} color={COLORS.white} />
          <Text style={styles.analyticsButtonText}>Analytics</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.infoButton}
          onPress={() => {
            setCurrentMeeting(item);
            setShowMeetingModal(true);
          }}
        >
          <Ionicons name="information-circle-outline" size={16} color={COLORS.gray600} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteMeeting(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const getTypeColor = (type) => {
    switch (type) {
      case 'class':
        return COLORS.blue600;
      case 'lab':
        return COLORS.green600;
      case 'office-hours':
        return COLORS.orange600;
      case 'parent-conference':
        return COLORS.purple600;
      case 'staff-meeting':
        return COLORS.red600;
      default:
        return COLORS.gray600;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'class':
        return 'Class';
      case 'lab':
        return 'Lab';
      case 'office-hours':
        return 'OH';
      case 'parent-conference':
        return 'PC';
      case 'staff-meeting':
        return 'SM';
      default:
        return 'Meeting';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Video Conference Management</Text>
        <TouchableOpacity 
          style={styles.analyticsButton}
          onPress={() => Alert.alert('System Analytics', 'Viewing system-wide video conference analytics...')}
        >
          <Ionicons name="analytics-outline" size={20} color={COLORS.white} />
          <Text style={styles.analyticsButtonText}>System</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'all' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'all' && styles.activeTabText
          ]}>
            All Meetings
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'classes' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('classes')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'classes' && styles.activeTabText
          ]}>
            Classes
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'meetings' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('meetings')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'meetings' && styles.activeTabText
          ]}>
            Staff Meetings
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'live', 'scheduled', 'ended'].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                filter === status && styles.activeFilterButton
              ]}
              onPress={() => setFilter(status)}
            >
              <Text style={[
                styles.filterText,
                filter === status && styles.activeFilterText
              ]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredMeetings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MeetingItem item={item} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Meeting Details Modal */}
      <Modal
        visible={showMeetingModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowMeetingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentMeeting?.title}</Text>
              <TouchableOpacity onPress={() => setShowMeetingModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.meetingDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Host:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.host} ({currentMeeting?.hostId})</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Course:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.courseName || 'General'} ({currentMeeting?.courseId || 'N/A'})</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Start Time:</Text>
                  <Text style={styles.detailValue}>
                    {currentMeeting?.startTime.toLocaleString()}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>End Time:</Text>
                  <Text style={styles.detailValue}>
                    {currentMeeting?.endTime.toLocaleString()}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Duration:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.duration} minutes</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Participants:</Text>
                  <Text style={styles.detailValue}>
                    {currentMeeting?.participants}/{currentMeeting?.maxParticipants}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.status}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type:</Text>
                  <Text style={styles.detailValue}>{getTypeLabel(currentMeeting?.type)}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Room ID:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.roomId}</Text>
                </View>
                
                {currentMeeting?.password && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Password:</Text>
                    <Text style={styles.detailValue}>{currentMeeting.password}</Text>
                  </View>
                )}
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Recording:</Text>
                  <Text style={styles.detailValue}>
                    {currentMeeting?.recordingEnabled ? 'Enabled' : 'Disabled'}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Waiting Room:</Text>
                  <Text style={styles.detailValue}>
                    {currentMeeting?.waitingRoom ? 'Enabled' : 'Disabled'}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Bandwidth Used:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.bandwidthUsed}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Avg Engagement:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.avgEngagement}%</Text>
                </View>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>
                  {currentMeeting?.description || 'No description provided.'}
                </Text>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Attendees ({currentMeeting?.attendees.length})</Text>
                {currentMeeting?.attendees.map((attendee, index) => (
                  <View key={index} style={styles.attendeeItem}>
                    <Text style={styles.attendeeName}>{attendee.name}</Text>
                    <View style={[styles.attendanceBadge, { backgroundColor: attendee.joined ? COLORS.green600 : COLORS.gray400 }]}>
                      <Text style={styles.attendanceText}>
                        {attendee.joined ? 'Joined' : 'Invited'}
                      </Text>
                    </View>
                    {attendee.joinTime && (
                      <Text style={styles.attendanceTime}>
                        {attendee.joinTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
              
              <View style={styles.modalActions}>
                {currentMeeting?.status === 'live' && (
                  <TouchableOpacity
                    style={styles.endButton}
                    onPress={() => {
                      endMeeting(currentMeeting.id);
                      setShowMeetingModal(false);
                    }}
                  >
                    <Ionicons name="stop-outline" size={20} color={COLORS.white} />
                    <Text style={styles.endButtonText}>End Meeting</Text>
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => {
                    deleteMeeting(currentMeeting.id);
                    setShowMeetingModal(false);
                  }}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.white} />
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Meeting Analytics Modal */}
      <Modal
        visible={showAnalyticsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAnalyticsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Meeting Analytics</Text>
              <TouchableOpacity onPress={() => setShowAnalyticsModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.analyticsSection}>
                <View style={styles.analyticsCard}>
                  <View style={styles.analyticsItem}>
                    <Ionicons name="people-outline" size={24} color={COLORS.blue600} />
                    <Text style={styles.analyticsValue}>{currentMeeting?.participants}</Text>
                    <Text style={styles.analyticsLabel}>Participants</Text>
                  </View>
                  
                  <View style={styles.analyticsItem}>
                    <Ionicons name="timer-outline" size={24} color={COLORS.green600} />
                    <Text style={styles.analyticsValue}>{currentMeeting?.duration}</Text>
                    <Text style={styles.analyticsLabel}>Duration (min)</Text>
                  </View>
                  
                  <View style={styles.analyticsItem}>
                    <Ionicons name="stats-chart-outline" size={24} color={COLORS.orange600} />
                    <Text style={styles.analyticsValue}>{currentMeeting?.avgEngagement}%</Text>
                    <Text style={styles.analyticsLabel}>Engagement</Text>
                  </View>
                </View>
                
                <View style={styles.analyticsCard}>
                  <View style={styles.analyticsItem}>
                    <Ionicons name="cloud-download-outline" size={24} color={COLORS.purple600} />
                    <Text style={styles.analyticsValue}>{currentMeeting?.bandwidthUsed}</Text>
                    <Text style={styles.analyticsLabel}>Bandwidth Used</Text>
                  </View>
                  
                  <View style={styles.analyticsItem}>
                    <Ionicons name="play-circle-outline" size={24} color={COLORS.red600} />
                    <Text style={styles.analyticsValue}>{currentMeeting?.recordingEnabled ? 'Yes' : 'No'}</Text>
                    <Text style={styles.analyticsLabel}>Recording</Text>
                  </View>
                  
                  <View style={styles.analyticsItem}>
                    <Ionicons name="chatbubbles-outline" size={24} color={COLORS.teal600} />
                    <Text style={styles.analyticsValue}>{currentMeeting?.attendees.filter(a => a.joined).length}</Text>
                    <Text style={styles.analyticsLabel}>Attended</Text>
                  </View>
                </View>
                
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Engagement Over Time</Text>
                  <View style={styles.engagementChart}>
                    {/* Simplified engagement chart */}
                    {[85, 82, 88, 90, 87, 89, 86, 91, 88, 84].map((value, index) => (
                      <View key={index} style={styles.engagementBar}>
                        <View 
                          style={[styles.engagementFill, { height: `${value}%`, backgroundColor: value > 85 ? COLORS.green600 : value > 75 ? COLORS.orange600 : COLORS.red600 }]} 
                        />
                        <Text style={styles.barLabel}>{index * 10}m</Text>
                      </View>
                    ))}
                  </View>
                </View>
                
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Participant Activity</Text>
                  <View style={styles.activityChart}>
                    {[
                      { name: 'Video On', value: 18, color: COLORS.blue600 },
                      { name: 'Audio On', value: 22, color: COLORS.green600 },
                      { name: 'Shared Screen', value: 3, color: COLORS.orange600 },
                      { name: 'Chat Messages', value: 45, color: COLORS.purple600 }
                    ].map((item, index) => (
                      <View key={index} style={styles.activityItem}>
                        <Text style={styles.activityName}>{item.name}</Text>
                        <View style={styles.activityBar}>
                          <View 
                            style={[styles.activityFill, { width: `${(item.value / 50) * 100}%`, backgroundColor: item.color }]} 
                          />
                        </View>
                        <Text style={styles.activityValue}>{item.value}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.exportButton}
                  onPress={() => Alert.alert('Export', 'Exporting meeting analytics...')}
                >
                  <Ionicons name="share-outline" size={20} color={COLORS.white} />
                  <Text style={styles.exportButtonText}>Export</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  analyticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  analyticsButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tabButton: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: COLORS.blue600,
  },
  tabText: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  activeTabText: {
    color: COLORS.blue600,
    fontWeight: '500',
  },
  filters: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: COLORS.blue600,
  },
  filterText: {
    color: COLORS.gray700,
    fontSize: 14,
  },
  activeFilterText: {
    color: COLORS.white,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  meetingItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  meetingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  meetingTypeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  typeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  meetingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    flex: 1,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red600,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
    marginRight: 4,
  },
  liveText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  hostText: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  courseText: {
    fontSize: 12,
    color: COLORS.blue600,
    marginBottom: 8,
  },
  meetingDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
  },
  analyticsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
    paddingVertical: 8,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
  },
  analyticsItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  analyticsText: {
    fontSize: 12,
    color: COLORS.black,
    marginLeft: 4,
  },
  meetingDescription: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
    marginBottom: 12,
  },
  meetingActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  endButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 0.25,
  },
  endButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  analyticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 0.3,
  },
  analyticsButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  infoButton: {
    backgroundColor: COLORS.gray100,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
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
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  meetingDetails: {
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailLabel: {
    fontWeight: '500',
    color: COLORS.black,
    width: 120,
  },
  detailValue: {
    color: COLORS.gray700,
    flex: 1,
  },
  section: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  attendeeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  attendeeName: {
    fontSize: 14,
    color: COLORS.black,
    flex: 1,
  },
  attendanceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  attendanceText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  attendanceTime: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  modalActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  analyticsSection: {
    padding: 16,
  },
  analyticsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  analyticsItem: {
    alignItems: 'center',
    flex: 1,
  },
  analyticsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: 4,
  },
  analyticsLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 2,
  },
  engagementChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    marginTop: 16,
  },
  engagementBar: {
    alignItems: 'center',
    flex: 1,
  },
  engagementFill: {
    width: '60%',
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 10,
    color: COLORS.gray600,
    marginTop: 4,
  },
  activityChart: {
    marginBottom: 16,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  activityName: {
    width: 100,
    fontSize: 14,
    color: COLORS.black,
  },
  activityBar: {
    flex: 1,
    height: 20,
    backgroundColor: COLORS.gray200,
    borderRadius: 10,
    overflow: 'hidden',
    marginRight: 8,
  },
  activityFill: {
    height: '100%',
    borderRadius: 10,
  },
  activityValue: {
    width: 30,
    fontSize: 14,
    color: COLORS.black,
    fontWeight: 'bold',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  exportButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red600,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default VideoConference;