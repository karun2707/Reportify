import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const ExtracurricularPage = () => {
  const [activities, setActivities] = useState([]);
  const [myActivities, setMyActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('browse');
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [joinData, setJoinData] = useState({
    motivation: '',
    availability: '',
    skills: ''
  });

  // Mock data for activities
  const mockActivities = [
    {
      id: '1',
      name: 'Computer Science Club',
      category: 'academic',
      type: 'club',
      description: 'Join fellow computer science enthusiasts to work on projects, attend workshops, and prepare for competitions.',
      requirements: ['Interest in programming', 'Willingness to learn', 'Commitment to attend meetings'],
      meetingSchedule: 'Every Tuesday 6-8 PM',
      location: 'CS Building, Room 201',
      contact: 'cs.club@university.edu',
      coordinator: 'Dr. Sarah Johnson',
      members: 42,
      joined: false,
      upcomingEvents: [
        { id: 'e1', name: 'Hackathon Prep', date: new Date('2024-01-20'), time: '10:00 AM' },
        { id: 'e2', name: 'Guest Speaker: AI Trends', date: new Date('2024-01-25'), time: '3:00 PM' }
      ],
      image: 'https://example.com/activity-cs-club.jpg'
    },
    {
      id: '2',
      name: 'Debate Team',
      category: 'leadership',
      type: 'team',
      description: 'Develop critical thinking and public speaking skills through competitive debate.',
      requirements: ['Strong communication skills', 'Ability to research topics', 'Teamwork mindset'],
      meetingSchedule: 'Every Thursday 5-7 PM',
      location: 'Student Union, Room 105',
      contact: 'debate.team@university.edu',
      coordinator: 'Prof. Michael Chen',
      members: 18,
      joined: false,
      upcomingEvents: [
        { id: 'e3', name: 'Regional Competition', date: new Date('2024-02-10'), time: '9:00 AM' },
        { id: 'e4', name: 'Practice Tournament', date: new Date('2024-01-30'), time: '2:00 PM' }
      ],
      image: 'https://example.com/activity-debate-team.jpg'
    },
    {
      id: '3',
      name: 'Volunteer Network',
      category: 'service',
      type: 'volunteer',
      description: 'Make a difference in the community through various volunteer opportunities.',
      requirements: ['Passion for helping others', 'Reliability', 'Flexibility with schedules'],
      meetingSchedule: 'Monthly meetings first Saturday',
      location: 'Community Center',
      contact: 'volunteer.network@university.edu',
      coordinator: 'Ms. Lisa Rodriguez',
      members: 127,
      joined: false,
      upcomingEvents: [
        { id: 'e5', name: 'Food Drive', date: new Date('2024-01-22'), time: '10:00 AM' },
        { id: 'e6', name: 'Senior Center Visit', date: new Date('2024-01-28'), time: '2:00 PM' }
      ],
      image: 'https://example.com/activity-volunteer-network.jpg'
    },
    {
      id: '4',
      name: 'Robotics Team',
      category: 'engineering',
      type: 'team',
      description: 'Design, build, and compete with robots in regional and national competitions.',
      requirements: ['Interest in robotics', 'Basic programming knowledge', 'Problem-solving skills'],
      meetingSchedule: 'Monday and Wednesday 4-6 PM',
      location: 'Engineering Building, Room 305',
      contact: 'robotics.team@university.edu',
      coordinator: 'Dr. James Wilson',
      members: 25,
      joined: false,
      upcomingEvents: [
        { id: 'e7', name: 'Regional Championship', date: new Date('2024-03-05'), time: '8:00 AM' },
        { id: 'e8', name: 'Robot Testing Day', date: new Date('2024-02-01'), time: '1:00 PM' }
      ],
      image: 'https://example.com/activity-robotics-team.jpg'
    },
    {
      id: '5',
      name: 'Environmental Club',
      category: 'environmental',
      type: 'club',
      description: 'Promote sustainability and environmental awareness on campus and in the community.',
      requirements: ['Passion for environment', 'Willingness to participate in events', 'Positive attitude'],
      meetingSchedule: 'Every Friday 3-4 PM',
      location: 'Green Building, Room 101',
      contact: 'environmental.club@university.edu',
      coordinator: 'Prof. Emma Green',
      members: 36,
      joined: false,
      upcomingEvents: [
        { id: 'e9', name: 'Campus Cleanup Day', date: new Date('2024-01-27'), time: '10:00 AM' },
        { id: 'e10', name: 'Sustainability Workshop', date: new Date('2024-02-03'), time: '2:00 PM' }
      ],
      image: 'https://example.com/activity-environmental-club.jpg'
    }
  ];

  // Mock data for my activities
  const mockMyActivities = [
    {
      id: '1',
      name: 'Computer Science Club',
      role: 'Member',
      joinDate: new Date('2023-09-15'),
      nextMeeting: new Date('2024-01-16'),
      status: 'active',
      points: 25
    },
    {
      id: '3',
      name: 'Volunteer Network',
      role: 'Volunteer',
      joinDate: new Date('2023-10-01'),
      nextMeeting: new Date('2024-02-03'),
      status: 'active',
      points: 40
    }
  ];

  useEffect(() => {
    loadActivities();
  }, []);

  useEffect(() => {
    filterActivities();
  }, [activeTab, filterCategory, filterType, searchQuery]);

  const loadActivities = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setActivities(mockActivities);
      setMyActivities(mockMyActivities);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  };

  const filterActivities = () => {
    // Filtering is handled by the active tab and filters
  };

  const joinActivity = async () => {
    if (!joinData.motivation) {
      Alert.alert('Error', 'Please explain your motivation to join');
      return;
    }

    // Add to my activities
    const activity = activities.find(a => a.id === selectedActivity.id);
    if (activity) {
      const myActivity = {
        id: activity.id,
        name: activity.name,
        role: 'Member',
        joinDate: new Date(),
        nextMeeting: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        status: 'active',
        points: 0
      };

      setMyActivities([...myActivities, myActivity]);
      
      // Update activity joined status
      setActivities(activities.map(a => 
        a.id === activity.id 
          ? { ...a, joined: true, members: a.members + 1 } 
          : a
      ));

      setShowJoinModal(false);
      setJoinData({
        motivation: '',
        availability: '',
        skills: ''
      });
      
      Alert.alert('Success', 'You have successfully joined the activity!');
    }
  };

  const leaveActivity = (activityId) => {
    Alert.alert(
      'Confirm Leave',
      'Are you sure you want to leave this activity?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Leave Activity', 
          style: 'destructive',
          onPress: () => {
            // Remove from my activities
            setMyActivities(myActivities.filter(a => a.id !== activityId));
            
            // Update activity joined status
            setActivities(activities.map(a => 
              a.id === activityId 
                ? { ...a, joined: false, members: a.members - 1 } 
                : a
            ));
            
            Alert.alert('Success', 'You have left the activity.');
          }
        }
      ]
    );
  };

  const getDataByTab = () => {
    switch (activeTab) {
      case 'browse':
        return activities;
      case 'joined':
        return myActivities;
      default:
        return [];
    }
  };

  const getCardComponent = (item) => {
    switch (activeTab) {
      case 'browse':
        return <ActivityCard item={item} />;
      case 'joined':
        return <JoinedActivityCard item={item} />;
      default:
        return null;
    }
  };

  const ActivityCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.activityCard}
      onPress={() => {
        setSelectedActivity(item);
        setShowActivityModal(true);
      }}
    >
      <View style={styles.activityImagePlaceholder}>
        <Ionicons name="people-outline" size={48} color={COLORS.primary} />
      </View>
      
      <View style={styles.activityInfo}>
        <Text style={styles.activityName}>{item.name}</Text>
        <Text style={styles.activityCategory}>{item.category}</Text>
        
        <Text style={styles.activityDescription} numberOfLines={2}>
          {item.description}
        </Text>
        
        <View style={styles.activityMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="people-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>{item.members} members</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>{item.location}</Text>
          </View>
        </View>
        
        <View style={styles.activitySchedule}>
          <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.scheduleText}>{item.meetingSchedule}</Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={[
          styles.actionButton,
          item.joined ? styles.leaveButton : styles.joinButton
        ]}
        onPress={() => {
          if (item.joined) {
            leaveActivity(item.id);
          } else {
            setSelectedActivity(item);
            setShowJoinModal(true);
          }
        }}
      >
        <Text style={styles.actionButtonText}>
          {item.joined ? 'Leave' : 'Join'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const JoinedActivityCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.joinedActivityCard}
      onPress={() => {
        const activity = activities.find(a => a.id === item.id);
        if (activity) {
          setSelectedActivity(activity);
          setShowActivityModal(true);
        }
      }}
    >
      <View style={styles.joinedActivityIcon}>
        <Ionicons name="checkmark-circle-outline" size={32} color={COLORS.green600} />
      </View>
      
      <View style={styles.joinedActivityInfo}>
        <Text style={styles.joinedActivityName}>{item.name}</Text>
        <Text style={styles.joinedActivityRole}>{item.role}</Text>
        
        <View style={styles.joinedActivityMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>Joined: {item.joinDate.toLocaleDateString()}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>Next: {item.nextMeeting.toLocaleDateString()}</Text>
          </View>
        </View>
        
        <View style={styles.joinedActivityStatus}>
          <Text style={[
            styles.statusText,
            { color: 
              item.status === 'active' ? COLORS.green600 :
              item.status === 'pending' ? COLORS.orange600 : COLORS.red600
            }
          ]}>
            {item.status}
          </Text>
          
          <Text style={styles.pointsText}>Points: {item.points}</Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.leaveButton}
        onPress={() => leaveActivity(item.id)}
      >
        <Ionicons name="exit-outline" size={20} color={COLORS.white} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading activities...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Extracurricular Activities</Text>
        <Text style={styles.headerSubtitle}>Explore and join campus organizations</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="people-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{activities.length}</Text>
            <Text style={styles.statLabel}>Activities</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>{myActivities.length}</Text>
            <Text style={styles.statLabel}>Joined</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="star-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>
              {myActivities.reduce((sum, a) => sum + a.points, 0)}
            </Text>
            <Text style={styles.statLabel}>Points</Text>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {[
          { key: 'browse', label: 'Browse', icon: 'compass-outline' },
          { key: 'joined', label: 'My Activities', icon: 'checkmark-circle-outline' }
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tabButton,
              activeTab === tab.key && styles.activeTabButton
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons 
              name={tab.icon} 
              size={16} 
              color={activeTab === tab.key ? COLORS.white : COLORS.gray600} 
            />
            <Text style={[
              styles.tabText,
              activeTab === tab.key && styles.activeTabText
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search and Filters */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${activeTab === 'browse' ? 'activities' : 'my activities'}...`}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Data List */}
      <FlatList
        data={getDataByTab()}
        renderItem={({ item }) => getCardComponent(item)}
        keyExtractor={(item) => item.id}
        style={styles.dataList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>
              {activeTab === 'browse' ? 'No activities found' : 'No activities joined yet'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {activeTab === 'browse' 
                ? 'Browse and join activities to get started' 
                : 'Join activities to see them here'}
            </Text>
          </View>
        }
      />

      {/* Activity Details Modal */}
      <Modal
        visible={showActivityModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Activity Details</Text>
            <TouchableOpacity
              onPress={() => setShowActivityModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedActivity && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.activityDetailHeader}>
                <View style={styles.activityImagePlaceholderLarge}>
                  <Ionicons name="people-outline" size={64} color={COLORS.primary} />
                </View>
                <View style={styles.activityDetailInfo}>
                  <Text style={styles.activityDetailName}>{selectedActivity.name}</Text>
                  <Text style={styles.activityDetailCategory}>{selectedActivity.category}</Text>
                  <Text style={styles.activityDetailType}>{selectedActivity.type}</Text>
                </View>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>{selectedActivity.description}</Text>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Requirements</Text>
                {selectedActivity.requirements.map((req, index) => (
                  <View key={index} style={styles.requirementItem}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.green600} />
                    <Text style={styles.requirementText}>{req}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Schedule & Location</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Meeting Schedule:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.meetingSchedule}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Location:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.location}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Contact:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.contact}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Coordinator:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.coordinator}</Text>
                </View>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Membership</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Members:</Text>
                  <Text style={styles.detailValue}>{selectedActivity.members}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={styles.detailValue}>
                    {selectedActivity.joined ? 'Joined' : 'Not joined'}
                  </Text>
                </View>
              </View>
              
              {selectedActivity.upcomingEvents && selectedActivity.upcomingEvents.length > 0 && (
                <View style={styles.infoSection}>
                  <Text style={styles.sectionTitle}>Upcoming Events</Text>
                  {selectedActivity.upcomingEvents.map((event) => (
                    <View key={event.id} style={styles.eventItem}>
                      <Text style={styles.eventName}>{event.name}</Text>
                      <Text style={styles.eventDate}>{event.date.toLocaleDateString()}</Text>
                      <Text style={styles.eventTime}>{event.time}</Text>
                    </View>
                  ))}
                </View>
              )}
              
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  selectedActivity.joined ? styles.leaveButton : styles.joinButton
                ]}
                onPress={() => {
                  if (selectedActivity.joined) {
                    leaveActivity(selectedActivity.id);
                    setShowActivityModal(false);
                  } else {
                    setShowActivityModal(false);
                    setShowJoinModal(true);
                  }
                }}
              >
                <Ionicons 
                  name={selectedActivity.joined ? "exit-outline" : "add-outline"} 
                  size={20} 
                  color={COLORS.white} 
                />
                <Text style={styles.actionButtonText}>
                  {selectedActivity.joined ? 'Leave Activity' : 'Join Activity'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Join Activity Modal */}
      <Modal
        visible={showJoinModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Join Activity</Text>
            <TouchableOpacity
              onPress={() => {
                setShowJoinModal(false);
                setJoinData({
                  motivation: '',
                  availability: '',
                  skills: ''
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedActivity && (
            <ScrollView style={styles.modalContent}>
              <Text style={styles.joinActivityName}>
                Joining: {selectedActivity.name}
              </Text>
              
              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Why do you want to join?</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Explain your motivation to join this activity..."
                  multiline
                  numberOfLines={4}
                  value={joinData.motivation}
                  onChangeText={(text) => setJoinData({...joinData, motivation: text})}
                />
              </View>
              
              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Availability</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="When are you available to participate?..."
                  multiline
                  numberOfLines={3}
                  value={joinData.availability}
                  onChangeText={(text) => setJoinData({...joinData, availability: text})}
                />
              </View>
              
              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Relevant Skills</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="What skills or experience do you bring?..."
                  multiline
                  numberOfLines={3}
                  value={joinData.skills}
                  onChangeText={(text) => setJoinData({...joinData, skills: text})}
                />
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Membership Benefits</Text>
                <Text style={styles.benefitText}>
                  • Network with like-minded peers\n
                  • Develop leadership skills\n
                  • Gain valuable experience\n
                  • Earn participation points\n
                  • Attend exclusive events
                </Text>
              </View>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.joinButton]}
                onPress={joinActivity}
              >
                <Ionicons name="checkmark-outline" size={20} color="white" />
                <Text style={styles.actionButtonText}>Confirm Join</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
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
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray600,
    marginLeft: 8,
  },
  activeTabText: {
    color: 'white',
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
  dataList: {
    flex: 1,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  joinedActivityCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  activityImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  joinedActivityIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  joinedActivityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  joinedActivityName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  activityCategory: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  activityRole: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  activityDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  activityMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  joinedActivityMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 4,
  },
  activitySchedule: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scheduleText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
  },
  joinButton: {
    backgroundColor: COLORS.primary,
  },
  leaveButton: {
    backgroundColor: COLORS.red600,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 4,
  },
  joinedActivityStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pointsText: {
    fontSize: 12,
    color: COLORS.orange600,
    fontWeight: '600',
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
  activityDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  activityImagePlaceholderLarge: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  activityDetailInfo: {
    flex: 1,
  },
  activityDetailName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  activityDetailCategory: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  activityDetailType: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  infoSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    marginLeft: 8,
    lineHeight: 18,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    width: 100,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  eventItem: {
    padding: 12,
    backgroundColor: COLORS.gray100,
    borderRadius: 8,
    marginBottom: 8,
  },
  eventName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 2,
  },
  eventTime: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  formSection: {
    marginBottom: 20,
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
  benefitText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  joinActivityName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
});

export default ExtracurricularPage;