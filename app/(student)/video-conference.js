import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const VideoConference = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [currentMeeting, setCurrentMeeting] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');

  // Mock data for video conferences
  useEffect(() => {
    const mockMeetings = [
      {
        id: '1',
        title: 'Mathematics Class Session',
        host: 'Mr. John Smith',
        startTime: new Date(Date.now() + 3600000),
        endTime: new Date(Date.now() + 7200000),
        duration: 60,
        participants: 24,
        maxParticipants: 30,
        status: 'upcoming',
        type: 'class',
        courseId: 'MATH101',
        courseName: 'Algebra II',
        roomId: 'math-class-room',
        password: 'math123',
        description: 'Weekly mathematics class session covering quadratic equations.',
        recordingEnabled: true,
        waitingRoom: false
      },
      {
        id: '2',
        title: 'Science Lab Session',
        host: 'Dr. Sarah Johnson',
        startTime: new Date(Date.now() + 7200000),
        endTime: new Date(Date.now() + 10800000),
        duration: 60,
        participants: 18,
        maxParticipants: 25,
        status: 'upcoming',
        type: 'lab',
        courseId: 'SCI201',
        courseName: 'Biology',
        roomId: 'science-lab-room',
        password: 'science456',
        description: 'Virtual lab session for cellular biology experiments.',
        recordingEnabled: true,
        waitingRoom: false
      },
      {
        id: '3',
        title: 'Office Hours - History',
        host: 'Prof. Michael Brown',
        startTime: new Date(Date.now() - 3600000),
        endTime: new Date(Date.now() + 3600000),
        duration: 60,
        participants: 8,
        maxParticipants: 20,
        status: 'live',
        type: 'office-hours',
        courseId: 'HIST301',
        courseName: 'World History',
        roomId: 'history-office-room',
        password: 'history789',
        description: 'Open office hours for history questions and discussions.',
        recordingEnabled: false,
        waitingRoom: true
      },
      {
        id: '4',
        title: 'Group Study - Physics',
        host: 'Emma Johnson',
        startTime: new Date(Date.now() - 7200000),
        endTime: new Date(Date.now() - 3600000),
        duration: 60,
        participants: 5,
        maxParticipants: 10,
        status: 'ended',
        type: 'study-group',
        courseId: 'PHYS101',
        courseName: 'Physics I',
        roomId: 'physics-study-room',
        password: 'physics101',
        description: 'Study group for upcoming physics exam.',
        recordingEnabled: true,
        waitingRoom: false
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
    if (activeTab === 'upcoming') return meeting.status === 'upcoming';
    if (activeTab === 'live') return meeting.status === 'live';
    if (activeTab === 'past') return meeting.status === 'ended';
    return true;
  });

  const joinMeeting = (meetingId) => {
    // In a real app, this would integrate with a video conferencing service
    Alert.alert(
      'Join Meeting',
      `Would you like to join "${meetings.find(m => m.id === meetingId)?.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Join',
          onPress: () => {
            Alert.alert('Meeting Joined', 'Connecting to video conference...');
          }
        }
      ]
    );
  };

  const copyMeetingLink = (roomId) => {
    Alert.alert('Copied', 'Meeting link copied to clipboard');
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
      
      <Text style={styles.hostText}>Hosted by: {item.host}</Text>
      <Text style={styles.courseText}>{item.courseName} ({item.courseId})</Text>
      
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
      
      <Text style={styles.meetingDescription}>{item.description}</Text>
      
      <View style={styles.meetingActions}>
        {item.status === 'upcoming' && (
          <TouchableOpacity
            style={styles.joinButton}
            onPress={() => joinMeeting(item.id)}
          >
            <Ionicons name="videocam-outline" size={16} color={COLORS.white} />
            <Text style={styles.joinButtonText}>Join Meeting</Text>
          </TouchableOpacity>
        )}
        
        {item.status === 'live' && (
          <TouchableOpacity
            style={styles.joinLiveButton}
            onPress={() => joinMeeting(item.id)}
          >
            <View style={styles.liveIndicatorSmall} />
            <Text style={styles.joinLiveButtonText}>Join Live</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={styles.copyButton}
          onPress={() => copyMeetingLink(item.roomId)}
        >
          <Ionicons name="copy-outline" size={16} color={COLORS.blue600} />
          <Text style={styles.copyButtonText}>Copy Link</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.infoButton}
          onPress={() => {
            setCurrentMeeting(item);
            setShowJoinModal(true);
          }}
        >
          <Ionicons name="information-circle-outline" size={16} color={COLORS.gray600} />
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
      case 'study-group':
        return COLORS.purple600;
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
      case 'study-group':
        return 'Study';
      default:
        return 'Meeting';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Video Conferences</Text>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => Alert.alert('Settings', 'Opening video conference settings...')}
        >
          <Ionicons name="settings-outline" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'upcoming' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'upcoming' && styles.activeTabText
          ]}>
            Upcoming
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>
              {meetings.filter(m => m.status === 'upcoming').length}
            </Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'live' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('live')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'live' && styles.activeTabText
          ]}>
            Live Now
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>
              {meetings.filter(m => m.status === 'live').length}
            </Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'past' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('past')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'past' && styles.activeTabText
          ]}>
            Past
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>
              {meetings.filter(m => m.status === 'ended').length}
            </Text>
          </View>
        </TouchableOpacity>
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

      {/* Meeting Info Modal */}
      <Modal
        visible={showJoinModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowJoinModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentMeeting?.title}</Text>
              <TouchableOpacity onPress={() => setShowJoinModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.meetingDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Host:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.host}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Course:</Text>
                  <Text style={styles.detailValue}>{currentMeeting?.courseName} ({currentMeeting?.courseId})</Text>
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
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>
                  {currentMeeting?.description || 'No description provided.'}
                </Text>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.joinButton}
                  onPress={() => {
                    joinMeeting(currentMeeting?.id);
                    setShowJoinModal(false);
                  }}
                >
                  <Ionicons name="videocam-outline" size={20} color={COLORS.white} />
                  <Text style={styles.joinButtonText}>
                    {currentMeeting?.status === 'live' ? 'Join Live' : 'Join Meeting'}
                  </Text>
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
  settingsButton: {
    backgroundColor: COLORS.blue600,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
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
  tabCount: {
    backgroundColor: COLORS.blue600,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  tabCountText: {
    color: COLORS.white,
    fontSize: 12,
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
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 0.4,
  },
  joinButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  joinLiveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 0.4,
  },
  joinLiveButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  liveIndicatorSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
    marginRight: 4,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray300,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 0.3,
    justifyContent: 'center',
  },
  copyButtonText: {
    color: COLORS.blue600,
    marginLeft: 4,
    fontSize: 14,
  },
  infoButton: {
    backgroundColor: COLORS.gray100,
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
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailLabel: {
    fontWeight: '500',
    color: COLORS.black,
    width: 100,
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
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  modalActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
});

export default VideoConference;