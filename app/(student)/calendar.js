import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterDate, setFilterDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: new Date(),
    startTime: '09:00',
    endTime: '10:00',
    type: 'academic',
    location: '',
    reminder: true
  });

  // Mock data for calendar events
  const mockEvents = [
    {
      id: '1',
      title: 'Mathematics Midterm Exam',
      description: 'Algebra and Calculus exam covering chapters 1-5',
      date: new Date('2024-01-20'),
      startTime: '09:00',
      endTime: '11:00',
      type: 'exam',
      location: 'Room A-201',
      reminder: true,
      priority: 'high'
    },
    {
      id: '2',
      title: 'Group Project Meeting',
      description: 'Team meeting to discuss final project presentation',
      date: new Date('2024-01-18'),
      startTime: '14:00',
      endTime: '15:30',
      type: 'meeting',
      location: 'Library Study Room 3',
      reminder: true,
      priority: 'medium'
    },
    {
      id: '3',
      title: 'Physics Lab Session',
      description: 'Lab experiment on electromagnetic fields',
      date: new Date('2024-01-19'),
      startTime: '10:00',
      endTime: '12:00',
      type: 'lab',
      location: 'Science Building Lab 2',
      reminder: true,
      priority: 'medium'
    },
    {
      id: '4',
      title: 'Career Fair',
      description: 'Annual career fair with industry professionals',
      date: new Date('2024-01-22'),
      startTime: '13:00',
      endTime: '17:00',
      type: 'event',
      location: 'Main Auditorium',
      reminder: true,
      priority: 'low'
    },
    {
      id: '5',
      title: 'Essay Deadline',
      description: 'Final essay submission for Literature course',
      date: new Date('2024-01-25'),
      startTime: '23:59',
      endTime: '23:59',
      type: 'deadline',
      location: 'Online Submission',
      reminder: true,
      priority: 'high'
    }
  ];

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, filterType, filterDate, searchQuery]);

  const loadEvents = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setEvents(mockEvents);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const filterEvents = () => {
    let filtered = [...events];
    
    if (filterType !== 'all') {
      filtered = filtered.filter(event => event.type === filterType);
    }
    
    // Filter by date (show events for the selected date)
    filtered = filtered.filter(event => 
      event.date.toDateString() === filterDate.toDateString()
    );
    
    if (searchQuery) {
      filtered = filtered.filter(event => 
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredEvents(filtered);
  };

  const createEvent = async () => {
    if (!newEvent.title || !newEvent.date) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const event = {
      id: (events.length + 1).toString(),
      ...newEvent,
      date: newEvent.date
    };

    setEvents([event, ...events]);
    setShowCreateModal(false);
    setNewEvent({
      title: '',
      description: '',
      date: new Date(),
      startTime: '09:00',
      endTime: '10:00',
      type: 'academic',
      location: '',
      reminder: true
    });
    
    Alert.alert('Success', 'Event created successfully');
  };

  const deleteEvent = (eventId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            setEvents(events.filter(event => event.id !== eventId));
            Alert.alert('Success', 'Event deleted successfully');
          }
        }
      ]
    );
  };

  const getEventTypeColor = (type) => {
    switch (type) {
      case 'exam': return COLORS.red600;
      case 'meeting': return COLORS.blue600;
      case 'lab': return COLORS.green600;
      case 'event': return COLORS.orange600;
      case 'deadline': return COLORS.purple600;
      default: return COLORS.gray600;
    }
  };

  const getEventTypeIcon = (type) => {
    switch (type) {
      case 'exam': return 'reader-outline';
      case 'meeting': return 'people-outline';
      case 'lab': return 'flask-outline';
      case 'event': return 'ticket-outline';
      case 'deadline': return 'alarm-outline';
      default: return 'calendar-outline';
    }
  };

  const EventItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.eventItem}
      onPress={() => {
        setSelectedEvent(item);
        setShowEventModal(true);
      }}
    >
      <View style={[styles.eventTypeIcon, { backgroundColor: `${getEventTypeColor(item.type)}20` }]}>
        <Ionicons name={getEventTypeIcon(item.type)} size={16} color={getEventTypeColor(item.type)} />
      </View>
      
      <View style={styles.eventInfo}>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventDescription} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.eventTime}>
          {item.startTime} - {item.endTime} • {item.location}
        </Text>
      </View>
      
      <View style={styles.eventPriority}>
        {item.reminder && <Ionicons name="notifications-outline" size={16} color={COLORS.orange600} />}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading calendar events...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        bounces={true}
      >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Academic Calendar</Text>
        <Text style={styles.headerSubtitle}>Manage your academic schedule and events</Text>
      </View>

      {/* Calendar Header */}
      <View style={styles.calendarHeader}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => setFilterDate(new Date(filterDate.getFullYear(), filterDate.getMonth() - 1, 1))}
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        
        <Text style={styles.monthYearText}>
          {filterDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
        
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => setFilterDate(new Date(filterDate.getFullYear(), filterDate.getMonth() + 1, 1))}
        >
          <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Weekday Headers */}
      <View style={styles.weekHeader}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <Text key={day} style={styles.weekDay}>{day}</Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarGrid}>
        {/* Render calendar days */}
        {Array.from({ length: 35 }, (_, index) => {
          const day = new Date(filterDate.getFullYear(), filterDate.getMonth(), 1 - filterDate.getDay() + index);
          const isCurrentMonth = day.getMonth() === filterDate.getMonth();
          const isSelected = day.toDateString() === filterDate.toDateString();
          
          // Count events for this day
          const dayEvents = events.filter(event => 
            event.date.toDateString() === day.toDateString()
          ).length;

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCell,
                isCurrentMonth && styles.currentMonthDay,
                !isCurrentMonth && styles.otherMonthDay,
                isSelected && styles.selectedDay
              ]}
              onPress={() => setFilterDate(day)}
            >
              <Text style={[
                styles.dayText,
                !isCurrentMonth && styles.otherMonthText,
                isSelected && styles.selectedDayText
              ]}>
                {day.getDate()}
              </Text>
              {dayEvents > 0 && (
                <View style={styles.eventIndicator}>
                  <Text style={styles.eventCount}>{dayEvents}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search events..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterContainer}>
          <Text style={styles.filterLabel}>Filter by Type:</Text>
          <View style={styles.filterButtons}>
            {['all', 'exam', 'meeting', 'lab', 'event', 'deadline'].map(type => (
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
          <Text style={styles.createButtonText}>Add Event</Text>
        </TouchableOpacity>
      </View>

      {/* Events List */}
      <View style={styles.eventsHeader}>
        <Text style={styles.eventsTitle}>Today's Events</Text>
        <Text style={styles.eventsCount}>{filteredEvents.length} events</Text>
      </View>
      
      <View style={styles.eventsList}>
        {filteredEvents.length > 0 ? (
          filteredEvents.map(event => <EventItem key={event.id} item={event} />)
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No events scheduled</Text>
            <Text style={styles.emptyStateSubtext}>Add events to stay organized</Text>
          </View>
        )}
      </View>
      </ScrollView>

      {/* Event Detail Modal */}
      <Modal
        visible={!!selectedEvent}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Event Details</Text>
            <TouchableOpacity
              onPress={() => {
                setShowEventModal(false);
                setSelectedEvent(null);
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedEvent && (
            <View style={styles.modalContent}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Title:</Text>
                <Text style={styles.detailValue}>{selectedEvent.title}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Description:</Text>
                <Text style={styles.detailValue}>{selectedEvent.description}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Date:</Text>
                <Text style={styles.detailValue}>{selectedEvent.date.toLocaleDateString()}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Time:</Text>
                <Text style={styles.detailValue}>{selectedEvent.startTime} - {selectedEvent.endTime}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Location:</Text>
                <Text style={styles.detailValue}>{selectedEvent.location}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Type:</Text>
                <View style={[styles.typeBadge, { borderColor: getEventTypeColor(selectedEvent.type) }]}>
                  <Text style={[styles.typeText, { color: getEventTypeColor(selectedEvent.type) }]}>{selectedEvent.type}</Text>
                </View>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Reminder:</Text>
                <Text style={styles.detailValue}>{selectedEvent.reminder ? 'Yes' : 'No'}</Text>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => {
                    setNewEvent(selectedEvent);
                    setShowEventModal(false);
                    setShowCreateModal(true);
                  }}
                >
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteEvent(selectedEvent.id)}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* Create Event Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {selectedEvent ? 'Edit Event' : 'Create New Event'}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowCreateModal(false);
                setSelectedEvent(null);
                setNewEvent({
                  title: '',
                  description: '',
                  date: new Date(),
                  startTime: '09:00',
                  endTime: '10:00',
                  type: 'academic',
                  location: '',
                  reminder: true
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.createForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter event title"
                value={newEvent.title}
                onChangeText={(text) => setNewEvent({...newEvent, title: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter event description"
                multiline
                numberOfLines={4}
                value={newEvent.description}
                onChangeText={(text) => setNewEvent({...newEvent, description: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => {
                  // In a real app, you would use a date picker
                  Alert.alert('Date Picker', 'Date picker would appear here');
                }}
              >
                <Text style={styles.inputPlaceholder}>
                  {newEvent.date.toLocaleDateString()}
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.timeRow}>
              <View style={styles.halfInputGroup}>
                <Text style={styles.inputLabel}>Start Time</Text>
                <TextInput
                  style={styles.input}
                  placeholder="HH:MM"
                  value={newEvent.startTime}
                  onChangeText={(text) => setNewEvent({...newEvent, startTime: text})}
                />
              </View>
              
              <View style={styles.halfInputGroup}>
                <Text style={styles.inputLabel}>End Time</Text>
                <TextInput
                  style={styles.input}
                  placeholder="HH:MM"
                  value={newEvent.endTime}
                  onChangeText={(text) => setNewEvent({...newEvent, endTime: text})}
                />
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Location</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter event location"
                value={newEvent.location}
                onChangeText={(text) => setNewEvent({...newEvent, location: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Type</Text>
              <View style={styles.pickerContainer}>
                {['academic', 'exam', 'meeting', 'lab', 'event', 'deadline'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.pickerOption,
                      newEvent.type === type && styles.selectedPickerOption
                    ]}
                    onPress={() => setNewEvent({...newEvent, type})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      newEvent.type === type && styles.selectedPickerOptionText
                    ]}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.checkboxRow}>
              <TouchableOpacity
                onPress={() => setNewEvent({...newEvent, reminder: !newEvent.reminder})}
              >
                <View style={[
                  styles.checkbox,
                  newEvent.reminder && styles.checkboxChecked
                ]}>
                  {newEvent.reminder && (
                    <Ionicons name="checkmark" size={16} color="white" />
                  )}
                </View>
              </TouchableOpacity>
              <Text style={styles.checkboxLabel}>Set Reminder</Text>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => {
                  setShowCreateModal(false);
                  setSelectedEvent(null);
                  setNewEvent({
                    title: '',
                    description: '',
                    date: new Date(),
                    startTime: '09:00',
                    endTime: '10:00',
                    type: 'academic',
                    location: '',
                    reminder: true
                  });
                }}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.saveButton]}
                onPress={selectedEvent ? () => {} : createEvent}
              >
                <Text style={styles.actionButtonText}>
                  {selectedEvent ? 'Update Event' : 'Create Event'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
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
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  navButton: {
    padding: 8,
  },
  monthYearText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  weekDay: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray600,
    width: '14%',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dayCell: {
    width: '14%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 2,
  },
  currentMonthDay: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
  },
  otherMonthDay: {
    backgroundColor: COLORS.gray100,
  },
  selectedDay: {
    backgroundColor: COLORS.primary,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  otherMonthText: {
    color: COLORS.gray400,
  },
  selectedDayText: {
    color: 'white',
  },
  eventIndicator: {
    position: 'absolute',
    bottom: 2,
    backgroundColor: COLORS.primary,
    borderRadius: 6,
    minWidth: 12,
    height: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventCount: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  controlsContainer: {
    marginBottom: 16,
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
  eventsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  eventsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  eventsCount: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  eventsList: {
    flex: 1,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  eventTypeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  eventDescription: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  eventTime: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  eventPriority: {
    alignItems: 'flex-end',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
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
  typeBadge: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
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
    marginHorizontal: 2,
  },
  editButton: {
    backgroundColor: COLORS.blue600,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
  },
  cancelButton: {
    backgroundColor: COLORS.gray500,
  },
  saveButton: {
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
  halfInputGroup: {
    flex: 1,
    marginBottom: 16,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  inputPlaceholder: {
    fontSize: 16,
    color: COLORS.gray600,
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
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.gray400,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxLabel: {
    fontSize: 14,
    color: COLORS.text,
  },
});

export default CalendarPage;