import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const FeedbackPage = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [filterCourse, setFilterCourse] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newFeedback, setNewFeedback] = useState({
    type: 'course',
    courseId: '',
    instructorId: '',
    rating: 5,
    comment: '',
    anonymous: false
  });

  // Mock data for feedback
  const mockFeedbacks = [
    {
      id: '1',
      type: 'course',
      courseId: 'CS101',
      courseName: 'Introduction to Computer Science',
      instructorId: 't001',
      instructorName: 'Dr. Smith',
      rating: 4,
      comment: 'Great course material, but could use more hands-on labs',
      anonymous: false,
      date: new Date('2024-01-10'),
      status: 'submitted'
    },
    {
      id: '2',
      type: 'instructor',
      courseId: 'MATH201',
      courseName: 'Calculus II',
      instructorId: 't002',
      instructorName: 'Prof. Johnson',
      rating: 5,
      comment: 'Excellent teaching style, very clear explanations',
      anonymous: true,
      date: new Date('2024-01-08'),
      status: 'submitted'
    },
    {
      id: '3',
      type: 'course',
      courseId: 'PHYS101',
      courseName: 'General Physics I',
      instructorId: 't003',
      instructorName: 'Dr. Williams',
      rating: 3,
      comment: 'Course content is good but pace is too fast',
      anonymous: false,
      date: new Date('2024-01-05'),
      status: 'submitted'
    },
    {
      id: '4',
      type: 'instructor',
      courseId: 'ENG101',
      courseName: 'Composition I',
      instructorId: 't004',
      instructorName: 'Prof. Davis',
      rating: 2,
      comment: 'Lectures are boring and assignments are unclear',
      anonymous: true,
      date: new Date('2024-01-03'),
      status: 'submitted'
    }
  ];

  // Mock data for courses
  const mockCourses = [
    { id: 'CS101', name: 'Introduction to Computer Science' },
    { id: 'MATH201', name: 'Calculus II' },
    { id: 'PHYS101', name: 'General Physics I' },
    { id: 'ENG101', name: 'Composition I' },
    { id: 'CHEM101', name: 'General Chemistry I' },
    { id: 'BIO101', name: 'Biology I' }
  ];

  // Mock data for instructors
  const mockInstructors = [
    { id: 't001', name: 'Dr. Smith' },
    { id: 't002', name: 'Prof. Johnson' },
    { id: 't003', name: 'Dr. Williams' },
    { id: 't004', name: 'Prof. Davis' },
    { id: 't005', name: 'Dr. Brown' },
    { id: 't006', name: 'Prof. Wilson' }
  ];

  useEffect(() => {
    loadFeedbackData();
  }, []);

  useEffect(() => {
    filterFeedbacks();
  }, [feedbacks, filterType, filterCourse, searchQuery]);

  const loadFeedbackData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setFeedbacks(mockFeedbacks);
      setFilteredFeedbacks(mockFeedbacks);
      setCourses(mockCourses);
      setInstructors(mockInstructors);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFeedbackData();
    setRefreshing(false);
  };

  const filterFeedbacks = () => {
    let filtered = [...feedbacks];
    
    if (filterType !== 'all') {
      filtered = filtered.filter(feedback => feedback.type === filterType);
    }
    
    if (filterCourse !== 'all') {
      filtered = filtered.filter(feedback => feedback.courseId === filterCourse);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(feedback => 
        feedback.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.instructorName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredFeedbacks(filtered);
  };

  const submitFeedback = async () => {
    if (!newFeedback.type || !newFeedback.courseId || newFeedback.rating === 0 || !newFeedback.comment) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const feedback = {
      id: (feedbacks.length + 1).toString(),
      ...newFeedback,
      date: new Date(),
      status: 'submitted',
      courseName: courses.find(c => c.id === newFeedback.courseId)?.name || '',
      instructorName: instructors.find(i => i.id === newFeedback.instructorId)?.name || ''
    };

    setFeedbacks([feedback, ...feedbacks]);
    setFilteredFeedbacks([feedback, ...filteredFeedbacks]);
    setShowFeedbackModal(false);
    setNewFeedback({
      type: 'course',
      courseId: '',
      instructorId: '',
      rating: 5,
      comment: '',
      anonymous: false
    });
    
    Alert.alert('Success', 'Feedback submitted successfully');
  };

  const deleteFeedback = (feedbackId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this feedback?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            const updatedFeedbacks = feedbacks.filter(feedback => feedback.id !== feedbackId);
            setFeedbacks(updatedFeedbacks);
            setFilteredFeedbacks(filteredFeedbacks.filter(feedback => feedback.id !== feedbackId));
            Alert.alert('Success', 'Feedback deleted successfully');
          }
        }
      ]
    );
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return COLORS.green600;
    if (rating >= 3) return COLORS.orange600;
    return COLORS.red600;
  };

  const getRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Ionicons 
        key={i} 
        name={i < rating ? "star" : "star-outline"} 
        size={20} 
        color={i < rating ? COLORS.gold || COLORS.orange600 : COLORS.gray400} 
      />
    ));
  };

  const FeedbackItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.feedbackItem}
      onPress={() => setSelectedFeedback(item)}
    >
      <View style={styles.feedbackHeader}>
        <View style={styles.feedbackType}>
          <Ionicons 
            name={item.type === 'course' ? 'book-outline' : 'person-outline'} 
            size={20} 
            color={COLORS.primary} 
          />
          <Text style={styles.feedbackTypeName}>
            {item.type === 'course' ? 'Course' : 'Instructor'}
          </Text>
        </View>
        <Text style={styles.feedbackDate}>{item.date.toLocaleDateString()}</Text>
      </View>
      
      <View style={styles.feedbackCourse}>
        <Text style={styles.feedbackCourseName}>{item.courseName}</Text>
        <Text style={styles.feedbackInstructor}>Instructor: {item.instructorName}</Text>
      </View>
      
      <View style={styles.feedbackRating}>
        <View style={styles.ratingStars}>
          {getRatingStars(item.rating)}
        </View>
        <Text style={[styles.ratingText, { color: getRatingColor(item.rating) }]}>
          {item.rating}/5
        </Text>
      </View>
      
      <Text style={styles.feedbackComment} numberOfLines={2}>
        "{item.comment}"
      </Text>
      
      <View style={styles.feedbackMeta}>
        <Text style={styles.anonymousTag}>
          {item.anonymous ? 'Anonymous' : 'Public'}
        </Text>
        <Text style={styles.statusTag}>
          {item.status}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading feedback...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Feedback System</Text>
        <Text style={styles.headerSubtitle}>Share your thoughts about courses and instructors</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="chatbubble-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{feedbacks.length}</Text>
            <Text style={styles.statLabel}>Total Feedback</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="star-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>
              {feedbacks.length > 0 
                ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1) 
                : 0}
            </Text>
            <Text style={styles.statLabel}>Avg Rating</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="eye-off-outline" size={24} color={COLORS.gray600} />
          <View>
            <Text style={styles.statValue}>
              {feedbacks.filter(f => f.anonymous).length}
            </Text>
            <Text style={styles.statLabel}>Anonymous</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search feedback..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Type:</Text>
              <View style={styles.filterButtons}>
                {['all', 'course', 'instructor'].map(type => (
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
            
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Course:</Text>
              <View style={styles.pickerContainer}>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => {
                    // In a real app, you would use a picker
                    Alert.alert('Course Picker', 'Course picker would appear here');
                  }}
                >
                  <Text style={styles.pickerText}>
                    {filterCourse === 'all' ? 'All Courses' : 
                     courses.find(c => c.id === filterCourse)?.name || 'All Courses'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.submitButton}
          onPress={() => setShowFeedbackModal(true)}
        >
          <Ionicons name="create-outline" size={20} color="white" />
          <Text style={styles.submitButtonText}>Submit Feedback</Text>
        </TouchableOpacity>
      </View>

      {/* Feedback List */}
      <FlatList
        data={filteredFeedbacks}
        renderItem={({ item }) => <FeedbackItem item={item} />}
        keyExtractor={(item) => item.id}
        style={styles.feedbackList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No feedback yet</Text>
            <Text style={styles.emptyStateSubtext}>Submit your first feedback to get started</Text>
          </View>
        }
      />

      {/* Submit Feedback Modal */}
      <Modal
        visible={showFeedbackModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Submit Feedback</Text>
            <TouchableOpacity
              onPress={() => {
                setShowFeedbackModal(false);
                setNewFeedback({
                  type: 'course',
                  courseId: '',
                  instructorId: '',
                  rating: 5,
                  comment: '',
                  anonymous: false
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.feedbackForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Feedback Type *</Text>
              <View style={styles.pickerContainer}>
                {['course', 'instructor'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.pickerOption,
                      newFeedback.type === type && styles.selectedPickerOption
                    ]}
                    onPress={() => setNewFeedback({...newFeedback, type})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      newFeedback.type === type && styles.selectedPickerOptionText
                    ]}>
                      {type === 'course' ? 'Course Feedback' : 'Instructor Feedback'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Select Course *</Text>
              <View style={styles.pickerContainer}>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => {
                    // In a real app, you would use a picker
                    Alert.alert('Course Picker', 'Course picker would appear here');
                  }}
                >
                  <Text style={styles.pickerText}>
                    {newFeedback.courseId ? 
                      courses.find(c => c.id === newFeedback.courseId)?.name || 'Select Course' :
                      'Select Course'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
            </View>
            
            {newFeedback.type === 'instructor' && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Select Instructor *</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={styles.pickerButton}
                    onPress={() => {
                      // In a real app, you would use a picker
                      Alert.alert('Instructor Picker', 'Instructor picker would appear here');
                    }}
                  >
                    <Text style={styles.pickerText}>
                      {newFeedback.instructorId ? 
                        instructors.find(i => i.id === newFeedback.instructorId)?.name || 'Select Instructor' :
                        'Select Instructor'}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={COLORS.gray600} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Rating *</Text>
              <View style={styles.ratingContainer}>
                {[1, 2, 3, 4, 5].map(star => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setNewFeedback({...newFeedback, rating: star})}
                  >
                    <Ionicons 
                      name={star <= newFeedback.rating ? "star" : "star-outline"} 
                      size={32} 
                      color={star <= newFeedback.rating ? COLORS.gold || COLORS.orange600 : COLORS.gray400} 
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.ratingText}>
                {newFeedback.rating === 1 ? 'Very Poor' :
                 newFeedback.rating === 2 ? 'Poor' :
                 newFeedback.rating === 3 ? 'Average' :
                 newFeedback.rating === 4 ? 'Good' : 'Excellent'}
              </Text>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Comment *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Share your detailed feedback..."
                multiline
                numberOfLines={6}
                value={newFeedback.comment}
                onChangeText={(text) => setNewFeedback({...newFeedback, comment: text})}
              />
            </View>
            
            <View style={styles.checkboxRow}>
              <TouchableOpacity
                onPress={() => setNewFeedback({...newFeedback, anonymous: !newFeedback.anonymous})}
              >
                <View style={[
                  styles.checkbox,
                  newFeedback.anonymous && styles.checkboxChecked
                ]}>
                  {newFeedback.anonymous && (
                    <Ionicons name="checkmark" size={16} color="white" />
                  )}
                </View>
              </TouchableOpacity>
              <Text style={styles.checkboxLabel}>Submit Anonymously</Text>
            </View>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.submitButtonModal]}
              onPress={submitFeedback}
            >
              <Text style={styles.actionButtonText}>Submit Feedback</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Feedback Detail Modal */}
      <Modal
        visible={!!selectedFeedback}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Feedback Details</Text>
            <TouchableOpacity
              onPress={() => setSelectedFeedback(null)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedFeedback && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.feedbackDetailHeader}>
                <View style={styles.feedbackDetailType}>
                  <Ionicons 
                    name={selectedFeedback.type === 'course' ? 'book-outline' : 'person-outline'} 
                    size={24} 
                    color={COLORS.primary} 
                  />
                  <Text style={styles.feedbackDetailTypeName}>
                    {selectedFeedback.type === 'course' ? 'Course Feedback' : 'Instructor Feedback'}
                  </Text>
                </View>
                <Text style={styles.feedbackDetailDate}>{selectedFeedback.date.toLocaleDateString()}</Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Course Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Course:</Text>
                  <Text style={styles.detailValue}>{selectedFeedback.courseName}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Instructor:</Text>
                  <Text style={styles.detailValue}>{selectedFeedback.instructorName}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Course ID:</Text>
                  <Text style={styles.detailValue}>{selectedFeedback.courseId}</Text>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Rating</Text>
                
                <View style={styles.ratingDetailContainer}>
                  <View style={styles.ratingStars}>
                    {getRatingStars(selectedFeedback.rating)}
                  </View>
                  <Text style={[styles.ratingText, { color: getRatingColor(selectedFeedback.rating) }]}>
                    {selectedFeedback.rating} out of 5 stars
                  </Text>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Feedback</Text>
                
                <Text style={styles.feedbackDetailComment}>
                  "{selectedFeedback.comment}"
                </Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Additional Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Submitted:</Text>
                  <Text style={styles.detailValue}>{selectedFeedback.date.toLocaleString()}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={styles.detailValue}>{selectedFeedback.status}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Visibility:</Text>
                  <Text style={styles.detailValue}>
                    {selectedFeedback.anonymous ? 'Anonymous' : 'Public'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteFeedback(selectedFeedback.id)}
                >
                  <Text style={styles.actionButtonText}>Delete Feedback</Text>
                </TouchableOpacity>
              </View>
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
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterGroup: {
    flex: 1,
    marginRight: 16,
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
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pickerButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    backgroundColor: COLORS.white,
  },
  pickerText: {
    fontSize: 16,
    color: COLORS.text,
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
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  feedbackList: {
    flex: 1,
  },
  feedbackItem: {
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
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  feedbackType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feedbackTypeName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 8,
  },
  feedbackDate: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  feedbackCourse: {
    marginBottom: 12,
  },
  feedbackCourseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  feedbackInstructor: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  feedbackRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingStars: {
    flexDirection: 'row',
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  feedbackComment: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  feedbackMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  anonymousTag: {
    fontSize: 12,
    color: COLORS.gray600,
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusTag: {
    fontSize: 12,
    color: COLORS.white,
    backgroundColor: COLORS.green600,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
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
  feedbackForm: {
    flex: 1,
    padding: 16,
  },
  modalContent: {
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
    height: 120,
    textAlignVertical: 'top',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 14,
    color: COLORS.text,
    textAlign: 'center',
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
  actionButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonModal: {
    backgroundColor: COLORS.primary,
    marginTop: 16,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  feedbackDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  feedbackDetailType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feedbackDetailTypeName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 8,
  },
  feedbackDetailDate: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  detailSection: {
    marginBottom: 20,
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
  ratingDetailContainer: {
    alignItems: 'center',
  },
  feedbackDetailComment: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: 16,
  },
});

export default FeedbackPage;