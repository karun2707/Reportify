import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import COLORS from '../../constants/Colors';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

// Real assignments from enrolled courses

const AssignmentsScreen = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserCourses, getPerformance, loading } = useData();
  
  const [activeFilter, setActiveFilter] = useState('all');
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submissionNotes, setSubmissionNotes] = useState('');

  useEffect(() => {
    const fetchAssignments = async () => {
      if (!loading && auth.userId) {
        try {
          const studentCourses = await getUserCourses(auth.userId);
          
          // Generate assignments from course performance data
          const assignmentsList = [];
          for (const course of studentCourses) {
            const performance = await getPerformance(auth.userId, course.id) || {};
            
            // Assignment 1
            if (performance.assignment1 !== undefined) {
              assignmentsList.push({
                id: `${course.id}_a1`,
                title: `${course.name} - Assignment 1`,
                course: course.name,
                courseCode: course.code,
                dueDate: '2024-10-15',
                dueTime: '11:59 PM',
                status: performance.assignment1 > 0 ? 'graded' : 'pending',
                priority: 'medium',
                description: `Complete Assignment 1 for ${course.name}`,
                totalMarks: 100,
                submittedDate: performance.assignment1 > 0 ? '2024-10-14' : null,
                grade: performance.assignment1 || null,
                feedback: performance.assignment1 > 0 ? 'Good work!' : null,
              });
            }
            
            // Assignment 2
            if (performance.assignment2 !== undefined) {
              assignmentsList.push({
                id: `${course.id}_a2`,
                title: `${course.name} - Assignment 2`,
                course: course.name,
                courseCode: course.code,
                dueDate: '2024-10-28',
                dueTime: '11:59 PM',
                status: performance.assignment2 > 0 ? 'graded' : 'pending',
                priority: 'high',
                description: `Complete Assignment 2 for ${course.name}`,
                totalMarks: 100,
                submittedDate: performance.assignment2 > 0 ? '2024-10-27' : null,
                grade: performance.assignment2 || null,
                feedback: performance.assignment2 > 0 ? 'Excellent work!' : null,
              });
            }
          }
          
          setAssignments(assignmentsList);
        } catch (error) {
          console.error('Error fetching assignments:', error);
        }
      }
    };
    fetchAssignments();
  }, [loading, auth.userId]);

  // Filter assignments
  const filteredAssignments = assignments.filter((assignment) => {
    if (activeFilter === 'all') return true;
    return assignment.status === activeFilter;
  });

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'graded':
        return COLORS.success;
      case 'submitted':
        return COLORS.primary;
      case 'overdue':
        return COLORS.danger;
      default:
        return COLORS.warning;
    }
  };

  // Get status background
  const getStatusBg = (status) => {
    switch (status) {
      case 'graded':
        return COLORS.green50;
      case 'submitted':
        return COLORS.blue50;
      case 'overdue':
        return COLORS.red50;
      default:
        return COLORS.orange50;
    }
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    return priority === 'high' ? COLORS.danger : COLORS.gray500;
  };

  // Calculate days remaining
  const getDaysRemaining = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Handle assignment tap
  const handleAssignmentPress = (assignment) => {
    setSelectedAssignment(assignment);
    setShowDetails(true);
  };

  // Handle submit assignment
  const handleSubmitAssignment = (assignment) => {
    setSelectedAssignment(assignment);
    setShowSubmitModal(true);
    setShowDetails(false);
  };

  // Confirm submission
  const confirmSubmission = () => {
    if (!submissionNotes.trim()) {
      Alert.alert('Error', 'Please add submission notes or attach a file.');
      return;
    }

    Alert.alert(
      'Confirm Submission',
      'Are you sure you want to submit this assignment? You cannot edit after submission.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: () => {
            // Update assignment status
            const updatedAssignments = assignments.map((a) =>
              a.id === selectedAssignment.id
                ? {
                    ...a,
                    status: 'submitted',
                    submittedDate: new Date().toISOString().split('T')[0],
                  }
                : a
            );
            setAssignments(updatedAssignments);
            setShowSubmitModal(false);
            setSubmissionNotes('');
            Alert.alert('Success', 'Assignment submitted successfully!');
          },
        },
      ]
    );
  };

  // Get stats
  const stats = {
    pending: assignments.filter((a) => a.status === 'pending').length,
    overdue: assignments.filter((a) => a.status === 'overdue').length,
    submitted: assignments.filter((a) => a.status === 'submitted').length,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: 'Assignments' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: COLORS.orange50 }]}>
            <Text style={[styles.statValue, { color: COLORS.warning }]}>{stats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: COLORS.red50 }]}>
            <Text style={[styles.statValue, { color: COLORS.danger }]}>{stats.overdue}</Text>
            <Text style={styles.statLabel}>Overdue</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: COLORS.blue50 }]}>
            <Text style={[styles.statValue, { color: COLORS.primary }]}>{stats.submitted}</Text>
            <Text style={styles.statLabel}>Submitted</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'all' && styles.filterButtonActive]}
            onPress={() => setActiveFilter('all')}>
            <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'pending' && styles.filterButtonActive]}
            onPress={() => setActiveFilter('pending')}>
            <Text
              style={[styles.filterText, activeFilter === 'pending' && styles.filterTextActive]}>
              Pending
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'submitted' && styles.filterButtonActive]}
            onPress={() => setActiveFilter('submitted')}>
            <Text
              style={[styles.filterText, activeFilter === 'submitted' && styles.filterTextActive]}>
              Submitted
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'graded' && styles.filterButtonActive]}
            onPress={() => setActiveFilter('graded')}>
            <Text style={[styles.filterText, activeFilter === 'graded' && styles.filterTextActive]}>
              Graded
            </Text>
          </TouchableOpacity>
        </View>

        {/* Assignment List */}
        {filteredAssignments.length > 0 ? (
          filteredAssignments.map((assignment) => {
            const daysRemaining = getDaysRemaining(assignment.dueDate);
            return (
              <TouchableOpacity
                key={assignment.id}
                style={styles.assignmentCard}
                onPress={() => handleAssignmentPress(assignment)}>
                <View style={styles.assignmentHeader}>
                  <View style={styles.assignmentTitleRow}>
                    <Text style={styles.assignmentTitle}>{assignment.title}</Text>
                    {assignment.priority === 'high' && (
                      <Ionicons
                        name="alert-circle"
                        size={18}
                        color={getPriorityColor(assignment.priority)}
                      />
                    )}
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusBg(assignment.status) },
                    ]}>
                    <Text style={[styles.statusText, { color: getStatusColor(assignment.status) }]}>
                      {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.courseText}>
                  {assignment.courseCode} • {assignment.course}
                </Text>

                <View style={styles.assignmentMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
                    <Text style={styles.metaText}>Due: {assignment.dueDate}</Text>
                  </View>
                  {assignment.status === 'pending' && daysRemaining >= 0 && (
                    <View style={styles.metaItem}>
                      <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
                      <Text style={styles.metaText}>
                        {daysRemaining === 0
                          ? 'Due Today'
                          : daysRemaining === 1
                          ? '1 day left'
                          : `${daysRemaining} days left`}
                      </Text>
                    </View>
                  )}
                  {assignment.grade !== null && (
                    <View style={styles.metaItem}>
                      <Ionicons name="star" size={14} color={COLORS.success} />
                      <Text style={[styles.metaText, { color: COLORS.success, fontWeight: '600' }]}>
                        {assignment.grade}/{assignment.totalMarks}
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={COLORS.gray400} />
            <Text style={styles.emptyText}>No assignments found</Text>
          </View>
        )}
      </ScrollView>

      {/* Assignment Details Modal */}
      <Modal
        visible={showDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetails(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedAssignment && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedAssignment.title}</Text>
                  <TouchableOpacity onPress={() => setShowDetails(false)}>
                    <Ionicons name="close" size={28} color={COLORS.gray600} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.detailsScroll}>
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Course</Text>
                    <Text style={styles.detailValue}>{selectedAssignment.course}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Description</Text>
                    <Text style={styles.detailValue}>{selectedAssignment.description}</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Due Date</Text>
                      <Text style={styles.detailValue}>{selectedAssignment.dueDate}</Text>
                    </View>
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Due Time</Text>
                      <Text style={styles.detailValue}>{selectedAssignment.dueTime}</Text>
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Total Marks</Text>
                    <Text style={styles.detailValue}>{selectedAssignment.totalMarks}</Text>
                  </View>

                  {selectedAssignment.submittedDate && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Submitted On</Text>
                      <Text style={styles.detailValue}>{selectedAssignment.submittedDate}</Text>
                    </View>
                  )}

                  {selectedAssignment.grade !== null && (
                    <>
                      <View style={styles.detailSection}>
                        <Text style={styles.detailLabel}>Grade</Text>
                        <Text style={[styles.detailValue, { color: COLORS.success, fontSize: 24 }]}>
                          {selectedAssignment.grade}/{selectedAssignment.totalMarks}
                        </Text>
                      </View>
                      {selectedAssignment.feedback && (
                        <View style={styles.feedbackSection}>
                          <Text style={styles.detailLabel}>Instructor Feedback</Text>
                          <Text style={styles.feedbackText}>{selectedAssignment.feedback}</Text>
                        </View>
                      )}
                    </>
                  )}
                </ScrollView>

                {selectedAssignment.status === 'pending' && (
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={() => handleSubmitAssignment(selectedAssignment)}>
                    <Ionicons name="cloud-upload-outline" size={20} color={COLORS.white} />
                    <Text style={styles.submitButtonText}>Submit Assignment</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Submit Assignment Modal */}
      <Modal
        visible={showSubmitModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSubmitModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit Assignment</Text>
              <TouchableOpacity onPress={() => setShowSubmitModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.submitForm}>
              {selectedAssignment && (
                <Text style={styles.submitCourse}>{selectedAssignment.title}</Text>
              )}

              <TouchableOpacity
                style={styles.uploadButton}
                onPress={() => Alert.alert('File Upload', 'File picker would open here')}>
                <Ionicons name="attach-outline" size={24} color={COLORS.primary} />
                <Text style={styles.uploadText}>Attach File</Text>
              </TouchableOpacity>

              <Text style={styles.inputLabel}>Submission Notes</Text>
              <TextInput
                style={styles.notesInput}
                placeholder="Add any notes or comments..."
                placeholderTextColor={COLORS.gray400}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                value={submissionNotes}
                onChangeText={setSubmissionNotes}
              />
            </ScrollView>

            <TouchableOpacity style={styles.confirmButton} onPress={confirmSubmission}>
              <Text style={styles.confirmButtonText}>Submit Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  scrollContent: {
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  assignmentCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  assignmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  assignmentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  courseText: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 12,
  },
  assignmentMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray500,
    marginTop: 16,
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
    maxHeight: '90%',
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
    flex: 1,
  },
  detailsScroll: {
    maxHeight: 400,
  },
  detailSection: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    gap: 16,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 6,
  },
  detailValue: {
    fontSize: 16,
    color: COLORS.gray900,
    fontWeight: '500',
  },
  feedbackSection: {
    backgroundColor: COLORS.blue50,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  feedbackText: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  submitForm: {
    maxHeight: 400,
  },
  submitCourse: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 20,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
    gap: 8,
  },
  uploadText: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '500',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: COLORS.gray900,
    minHeight: 120,
  },
  confirmButton: {
    backgroundColor: COLORS.success,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AssignmentsScreen;
