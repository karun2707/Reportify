import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const VideoConference = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentMeeting, setCurrentMeeting] = useState(null);
  const [newMeeting, setNewMeeting] = useState({
    title: '',
    startTime: new Date(Date.now() + 3600000),
    endTime: new Date(Date.now() + 7200000),
    duration: 60,
    maxParticipants: 30,
    type: 'class',
    courseId: '',
    courseName: '',
    description: '',
    recordingEnabled: true,
    waitingRoom: false,
    password: ''
  });
  const [activeTab, setActiveTab] = useState('scheduled');

  // Mock data for video conferences
  useEffect(() => {
    const mockMeetings = [
      {
        id: '1',
        title: 'Mathematics Class Session',
        host: 'John Smith',
        startTime: new Date(Date.now() + 3600000),
        endTime: new Date(Date.now() + 7200000),
        duration: 60,
        participants: 24,
        maxParticipants: 30,
        status: 'scheduled',
        type: 'class',
        courseId: 'MATH101',
        courseName: 'Algebra II',
        roomId: 'math-class-room',
        password: 'math123',
        description: 'Weekly mathematics class session covering quadratic equations.',
        recordingEnabled: true,
        waitingRoom: false,
        attendees: [
          { id: 's1', name: 'Emma Johnson', joined: true },
          { id: 's2', name: 'Michael Chen', joined: false },
          { id: 's3', name: 'Sophia Rodriguez', joined: true }
        ]
      },
      {
        id: '2',
        title: 'Science Lab Session',
        host: 'John Smith',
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
        attendees: [
          { id: 's4', name: 'David Wilson', joined: false },
          { id: 's5', name: 'Olivia Davis', joined: false }
        ]
      },
      {
        id: '3',
        title: 'Office Hours - History',
        host: 'John Smith',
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
        waitingRoom: true,
        attendees: [
          { id: 's6', name: 'James Taylor', joined: true },
          { id: 's7', name: 'Emily Anderson', joined: true }
        ]
      },
      {
        id: '4',
        title: 'Parent Conference - Emma Johnson',
        host: 'John Smith',
        startTime: new Date(Date.now() - 7200000),
        endTime: new Date(Date.now() - 3600000),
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
        attendees: [
          { id: 'p1', name: 'Sarah Johnson', joined: true },
          { id: 't1', name: 'John Smith', joined: true }
        ]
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
    if (activeTab === 'scheduled') return meeting.status === 'scheduled';
    if (activeTab === 'live') return meeting.status === 'live';
    if (activeTab === 'past') return meeting.status === 'ended';
    return true;
  });

  const startMeeting = (meetingId) => {
    // In a real app, this would integrate with a video conferencing service
    Alert.alert(
      'Start Meeting',
      `Would you like to start "${meetings.find(m => m.id === meetingId)?.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start',
          onPress: () => {
            Alert.alert('Meeting Started', 'Starting video conference...');
            // Update meeting status to live
            setMeetings(prev => prev.map(m => 
              m.id === meetingId ? { ...m, status: 'live' } : m
            ));
          }
        }
      ]
    );
  };

  const joinMeeting = (meetingId) => {
    // In a real app, this would integrate with a video conferencing service
    Alert.alert('Join Meeting', 'Connecting to video conference...');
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

  const createMeeting = () => {
    if (!newMeeting || !newMeeting.title || !newMeeting.courseId) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    const meeting = {
      id: Date.now().toString(),
      title: newMeeting.title,
      host: 'John Smith', // Current teacher
      startTime: newMeeting.startTime,
      endTime: newMeeting.endTime,
      duration: newMeeting.duration,
      participants: 0,
      maxParticipants: newMeeting.maxParticipants,
      status: 'scheduled',
      type: newMeeting.type,
      courseId: newMeeting.courseId,
      courseName: newMeeting.courseName,
      roomId: `room-${Date.now()}`,
      password: newMeeting.password || 'meeting123',
      description: newMeeting.description,
      recordingEnabled: newMeeting.recordingEnabled,
      waitingRoom: newMeeting.waitingRoom,
      attendees: []
    };

    setMeetings(prev => [meeting, ...prev]);
    setShowCreateModal(false);
    setNewMeeting({
      title: '',
      startTime: new Date(Date.now() + 3600000),
      endTime: new Date(Date.now() + 7200000),
      duration: 60,
      maxParticipants: 30,
      type: 'class',
      courseId: '',
      courseName: '',
      description: '',
      recordingEnabled: true,
      waitingRoom: false,
      password: ''
    });
  };

  const MeetingItem = ({ item }) => {
    if (!item) return null;
    
    return (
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
      
      <Text style={styles.meetingDescription}>{item.description}</Text>
      
      <View style={styles.meetingActions}>
        {item.status === 'scheduled' && (
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => startMeeting(item.id)}
          >
            <Ionicons name="play-outline" size={16} color={COLORS.white} />
            <Text style={styles.startButtonText}>Start</Text>
          </TouchableOpacity>
        )}
        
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
          style={styles.joinButton}
          onPress={() => joinMeeting(item.id)}
        >
          <Ionicons name="videocam-outline" size={16} color={COLORS.white} />
          <Text style={styles.joinButtonText}>
            {item.status === 'live' ? 'Join' : 'Preview'}
          </Text>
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
      </View>
    </View>
  );
};

  const getTypeColor = (type) => {
    switch ((type || '').toLowerCase()) {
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
    switch ((type || '').toLowerCase()) {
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
        <Text style={styles.title}>Video Conferences</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.createButtonText}>New Meeting</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'scheduled' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('scheduled')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'scheduled' && styles.activeTabText
          ]}>
            Scheduled
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>
              {meetings.filter(m => m.status === 'scheduled').length}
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
                  <Text style={styles.detailValue}>{currentMeeting?.host}</Text>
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
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Attendees ({currentMeeting?.attendees?.length || 0})</Text>
                {currentMeeting?.attendees && currentMeeting.attendees.length > 0 ? (
                  currentMeeting.attendees.map((attendee, index) => (
                    <View key={index} style={styles.attendeeItem}>
                      <Text style={styles.attendeeName}>{attendee.name}</Text>
                      <View style={[styles.attendanceBadge, { backgroundColor: attendee.joined ? COLORS.green600 : COLORS.gray400 }]}>
                        <Text style={styles.attendanceText}>
                          {attendee.joined ? 'Joined' : 'Invited'}
                        </Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={styles.noAttendeesText}>No attendees yet</Text>
                )}
              </View>
              
              <View style={styles.modalActions}>
                {currentMeeting?.status === 'scheduled' && (
                  <TouchableOpacity
                    style={styles.startButton}
                    onPress={() => {
                      startMeeting(currentMeeting.id);
                      setShowMeetingModal(false);
                    }}
                  >
                    <Ionicons name="play-outline" size={20} color={COLORS.white} />
                    <Text style={styles.startButtonText}>Start Meeting</Text>
                  </TouchableOpacity>
                )}
                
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
                  style={styles.joinButton}
                  onPress={() => {
                    joinMeeting(currentMeeting.id);
                    setShowMeetingModal(false);
                  }}
                >
                  <Ionicons name="videocam-outline" size={20} color={COLORS.white} />
                  <Text style={styles.joinButtonText}>
                    {currentMeeting?.status === 'live' ? 'Join' : 'Preview'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Create Meeting Modal */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Meeting</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.formSection}>
                <Text style={styles.label}>Meeting Title</Text>
                <View style={styles.input}>
                  <Ionicons name="videocam-outline" size={20} color={COLORS.gray600} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Enter meeting title"
                    value={newMeeting?.title || ''}
                    onChangeText={(text) => setNewMeeting({...newMeeting, title: text})}
                  />
                </View>
                
                <Text style={styles.label}>Course</Text>
                <View style={styles.input}>
                  <Ionicons name="book-outline" size={20} color={COLORS.gray600} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Course ID"
                    value={newMeeting?.courseId || ''}
                    onChangeText={(text) => setNewMeeting({...newMeeting, courseId: text})}
                  />
                </View>
                
                <TextInput
                  style={[styles.input, styles.inputField]}
                  placeholder="Course Name"
                  value={newMeeting?.courseName || ''}
                  onChangeText={(text) => setNewMeeting({...newMeeting, courseName: text})}
                />
                
                <Text style={styles.label}>Meeting Type</Text>
                <View style={styles.picker}>
                  {['class', 'lab', 'office-hours', 'parent-conference', 'staff-meeting'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.pickerOption,
                        newMeeting?.type === type && styles.selectedPickerOption
                      ]}
                      onPress={() => setNewMeeting({...newMeeting, type})}
                    >
                      <Text style={[
                        styles.pickerText,
                        newMeeting?.type === type && styles.selectedPickerText
                      ]}>
                        {getTypeLabel(type)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <Text style={styles.label}>Time</Text>
                <View style={styles.timeRow}>
                  <View style={styles.timeInput}>
                    <Text style={styles.timeLabel}>Start</Text>
                    <TouchableOpacity
                      style={styles.timeButton}
                      onPress={() => {}}
                    >
                      <Text style={styles.timeText}>
                        {newMeeting?.startTime ? newMeeting.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Select Time'}
                      </Text>
                      <Ionicons name="time-outline" size={20} color={COLORS.gray600} />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.timeInput}>
                    <Text style={styles.timeLabel}>End</Text>
                    <TouchableOpacity
                      style={styles.timeButton}
                      onPress={() => {}}
                    >
                      <Text style={styles.timeText}>
                        {newMeeting?.endTime ? newMeeting.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Select Time'}
                      </Text>
                      <Ionicons name="time-outline" size={20} color={COLORS.gray600} />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <Text style={styles.label}>Duration (minutes)</Text>
                <View style={styles.input}>
                  <Ionicons name="timer-outline" size={20} color={COLORS.gray600} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Duration"
                    value={newMeeting?.duration.toString() || ''}
                    onChangeText={(text) => setNewMeeting({...newMeeting, duration: parseInt(text) || 60})}
                    keyboardType="numeric"
                  />
                </View>
                
                <Text style={styles.label}>Max Participants</Text>
                <View style={styles.input}>
                  <Ionicons name="people-outline" size={20} color={COLORS.gray600} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Max participants"
                    value={newMeeting?.maxParticipants.toString() || ''}
                    onChangeText={(text) => setNewMeeting({...newMeeting, maxParticipants: parseInt(text) || 30})}
                    keyboardType="numeric"
                  />
                </View>
                
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Meeting description"
                  value={newMeeting?.description || ''}
                  onChangeText={(text) => setNewMeeting({...newMeeting, description: text})}
                  multiline
                  numberOfLines={4}
                />
                
                <Text style={styles.label}>Options</Text>
                <View style={styles.optionsContainer}>
                  <TouchableOpacity
                    style={styles.optionItem}
                    onPress={() => setNewMeeting({...newMeeting, recordingEnabled: !newMeeting?.recordingEnabled})}
                  >
                    <Ionicons 
                      name={newMeeting?.recordingEnabled ? "checkbox-outline" : "square-outline"} 
                      size={24} 
                      color={COLORS.blue600} 
                    />
                    <Text style={styles.optionText}>Enable Recording</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.optionItem}
                    onPress={() => setNewMeeting({...newMeeting, waitingRoom: !newMeeting?.waitingRoom})}
                  >
                    <Ionicons 
                      name={newMeeting?.waitingRoom ? "checkbox-outline" : "square-outline"} 
                      size={24} 
                      color={COLORS.blue600} 
                    />
                    <Text style={styles.optionText}>Enable Waiting Room</Text>
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.label}>Password (Optional)</Text>
                <View style={styles.input}>
                  <Ionicons name="lock-closed-outline" size={20} color={COLORS.gray600} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Meeting password"
                    value={newMeeting?.password || ''}
                    onChangeText={(text) => setNewMeeting({...newMeeting, password: text})}
                    secureTextEntry
                  />
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowCreateModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.createButton}
                  onPress={createMeeting}
                >
                  <Text style={styles.createButtonText}>Create Meeting</Text>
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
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
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.green600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 0.3,
  },
  startButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  endButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 0.3,
  },
  endButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 0.3,
  },
  joinButtonText: {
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
  },
  attendanceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  attendanceText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  formSection: {
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.black,
    marginBottom: 8,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  inputField: {
    flex: 1,
    fontSize: 16,
    color: COLORS.black,
    marginLeft: 8,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  picker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  pickerOption: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedPickerOption: {
    backgroundColor: COLORS.blue600,
  },
  pickerText: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  selectedPickerText: {
    color: COLORS.white,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  timeInput: {
    flex: 0.48,
  },
  timeLabel: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  timeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    backgroundColor: COLORS.white,
  },
  timeText: {
    fontSize: 16,
    color: COLORS.black,
  },
  optionsContainer: {
    marginBottom: 16,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionText: {
    fontSize: 16,
    color: COLORS.black,
    marginLeft: 8,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    color: COLORS.gray700,
    fontWeight: '500',
  },
  createButton: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.blue600,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  createButtonText: {
    color: COLORS.white,
    fontWeight: '500',
  },
  noAttendeesText: {
    fontSize: 14,
    color: COLORS.gray600,
    textAlign: 'center',
    paddingVertical: 10,
  },
});

export default VideoConference;