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
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  red100: '#fee2e2',
  red600: '#dc2626',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
};

const AssignmentsPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserCourses } = useData();

  const [activeTab, setActiveTab] = useState('active');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // Form state
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentCourse, setAssignmentCourse] = useState('');
  const [assignmentDescription, setAssignmentDescription] = useState('');
  const [assignmentDueDate, setAssignmentDueDate] = useState('');
  const [assignmentMaxMarks, setAssignmentMaxMarks] = useState('100');
  const [assignmentType, setAssignmentType] = useState('Assignment');

  useEffect(() => {
    const fetchData = async () => {
      if (auth.userId) {
        try {
          const teacherCourses = await getUserCourses(auth.userId);
          setCourses(teacherCourses);
          loadAssignments();
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    };
    fetchData();
  }, [auth.userId]);

  const loadAssignments = () => {
    // Sample assignments - in production, fetch from backend
    const sampleAssignments = [
      {
        id: '1',
        title: 'IT Project Management - Assignment 4',
        course: 'CB19841',
        courseName: 'IT Project Management',
        type: 'Assignment',
        dueDate: '2024-11-15',
        maxMarks: 100,
        description: 'Create project plan and WBS for sample project',
        status: 'active',
        submissions: 18,
        totalStudents: 25,
        graded: 12,
        avgScore: 85,
      },
      {
        id: '2',
        title: 'Midterm Exam',
        course: 'CB19841',
        courseName: 'IT Project Management',
        type: 'Exam',
        dueDate: '2024-11-20',
        maxMarks: 100,
        description: 'Covers chapters 1-5 on project management',
        status: 'active',
        submissions: 0,
        totalStudents: 25,
        graded: 0,
        avgScore: 0,
      },
      {
        id: '3',
        title: 'Marketing Research Quiz 2',
        course: 'BA19801',
        courseName: 'Marketing Research & Marketing Management',
        type: 'Quiz',
        dueDate: '2024-11-10',
        maxMarks: 50,
        description: 'Market analysis and research methods',
        status: 'active',
        submissions: 8,
        totalStudents: 15,
        graded: 8,
        avgScore: 42,
      },
      {
        id: '4',
        title: 'Project Evaluation Report',
        course: 'CB19811',
        courseName: 'Project Evaluation II',
        type: 'Assignment',
        dueDate: '2024-10-30',
        maxMarks: 100,
        description: 'Submit project evaluation documentation',
        status: 'completed',
        submissions: 25,
        totalStudents: 25,
        graded: 25,
        avgScore: 88,
      },
    ];
    setAssignments(sampleAssignments);
  };

  const handleCreateAssignment = () => {
    if (!assignmentTitle || !assignmentCourse || !assignmentDueDate) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    const newAssignment = {
      id: Date.now().toString(),
      title: assignmentTitle,
      course: assignmentCourse,
      courseName: courses.find(c => c.code === assignmentCourse)?.name || '',
      type: assignmentType,
      dueDate: assignmentDueDate,
      maxMarks: parseInt(assignmentMaxMarks),
      description: assignmentDescription,
      status: 'active',
      submissions: 0,
      totalStudents: courses.find(c => c.code === assignmentCourse)?.students?.length || 0,
      graded: 0,
      avgScore: 0,
    };

    setAssignments([newAssignment, ...assignments]);
    
    Alert.alert(
      'Success',
      `Assignment "${assignmentTitle}" created successfully!\n\nCourse: ${assignmentCourse}\nDue Date: ${assignmentDueDate}`
    );

    // Reset form
    setAssignmentTitle('');
    setAssignmentCourse('');
    setAssignmentDescription('');
    setAssignmentDueDate('');
    setAssignmentMaxMarks('100');
    setShowCreateModal(false);
  };

  const handleAssignmentPress = (assignment) => {
    setSelectedAssignment(assignment);
    Alert.alert(
      assignment.title,
      `Course: ${assignment.courseName}
Due: ${assignment.dueDate}
Submissions: ${assignment.submissions}/${assignment.totalStudents}
Graded: ${assignment.graded}/${assignment.submissions}

${assignment.description}`,
      [
        { text: 'Close', style: 'cancel' },
        {
          text: 'View Submissions',
          onPress: () => {
            Alert.alert('View Submissions', 'Navigate to submission grading page');
          },
        },
      ]
    );
  };

  const handleDeleteAssignment = (assignmentId) => {
    Alert.alert(
      'Delete Assignment',
      'Are you sure you want to delete this assignment? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setAssignments(assignments.filter(a => a.id !== assignmentId));
            Alert.alert('Deleted', 'Assignment deleted successfully');
          },
        },
      ]
    );
  };

  const filteredAssignments = assignments.filter(a => 
    activeTab === 'active' ? a.status === 'active' : a.status === 'completed'
  );

  const renderAssignmentCard = (assignment) => {
    const isOverdue = new Date(assignment.dueDate) < new Date() && assignment.status === 'active';
    const submissionRate = (assignment.submissions / assignment.totalStudents) * 100;

    return (
      <TouchableOpacity
        key={assignment.id}
        style={[styles.assignmentCard, isOverdue && styles.overdueCard]}
        onPress={() => handleAssignmentPress(assignment)}>
        <View style={styles.assignmentHeader}>
          <View style={styles.assignmentTypeContainer}>
            <View style={[
              styles.typeBadge,
              assignment.type === 'Exam' ? { backgroundColor: COLORS.red100 } :
              assignment.type === 'Quiz' ? { backgroundColor: COLORS.orange100 } :
              { backgroundColor: COLORS.blue100 }
            ]}>
              <Text style={[
                styles.typeText,
                assignment.type === 'Exam' ? { color: COLORS.red600 } :
                assignment.type === 'Quiz' ? { color: COLORS.accent } :
                { color: COLORS.primary }
              ]}>
                {assignment.type}
              </Text>
            </View>
            {isOverdue && (
              <View style={styles.overdueBadge}>
                <Ionicons name="alert-circle" size={14} color={COLORS.red600} />
                <Text style={styles.overdueText}>Overdue</Text>
              </View>
            )}
          </View>
          <TouchableOpacity onPress={() => handleDeleteAssignment(assignment.id)}>
            <Ionicons name="trash-outline" size={20} color={COLORS.red600} />
          </TouchableOpacity>
        </View>

        <Text style={styles.assignmentTitle}>{assignment.title}</Text>
        <Text style={styles.assignmentCourse}>{assignment.courseName}</Text>

        <View style={styles.assignmentInfo}>
          <View style={styles.infoItem}>
            <Ionicons name="calendar-outline" size={16} color={COLORS.gray600} />
            <Text style={styles.infoText}>Due: {assignment.dueDate}</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="trophy-outline" size={16} color={COLORS.gray600} />
            <Text style={styles.infoText}>Max: {assignment.maxMarks} marks</Text>
          </View>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressInfo}>
            <Text style={styles.progressLabel}>Submissions</Text>
            <Text style={styles.progressValue}>
              {assignment.submissions}/{assignment.totalStudents}
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${submissionRate}%` }]} />
          </View>
        </View>

        <View style={styles.assignmentFooter}>
          <View style={styles.footerItem}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.green600} />
            <Text style={styles.footerText}>Graded: {assignment.graded}</Text>
          </View>
          {assignment.graded > 0 && (
            <View style={styles.footerItem}>
              <Ionicons name="trending-up-outline" size={18} color={COLORS.primary} />
              <Text style={styles.footerText}>Avg: {assignment.avgScore}%</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Assignment Management',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{assignments.filter(a => a.status === 'active').length}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: COLORS.accent }]}>
            {assignments.filter(a => a.submissions < a.totalStudents && a.status === 'active').length}
          </Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: COLORS.green600 }]}>
            {assignments.reduce((sum, a) => sum + a.submissions, 0)}
          </Text>
          <Text style={styles.statLabel}>Submissions</Text>
        </View>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.tabActive]}
          onPress={() => setActiveTab('active')}>
          <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
            Active ({assignments.filter(a => a.status === 'active').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.tabActive]}
          onPress={() => setActiveTab('completed')}>
          <Text style={[styles.tabText, activeTab === 'completed' && styles.tabTextActive]}>
            Completed ({assignments.filter(a => a.status === 'completed').length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {filteredAssignments.length > 0 ? (
          filteredAssignments.map(renderAssignmentCard)
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={COLORS.gray400} />
            <Text style={styles.emptyText}>No {activeTab} assignments</Text>
            <Text style={styles.emptySubtext}>Create your first assignment using the + button</Text>
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowCreateModal(true)}>
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>

      {/* Create Assignment Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Assignment</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <Text style={styles.inputLabel}>Assignment Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., IT Project Management Assignment 4"
                placeholderTextColor={COLORS.gray400}
                value={assignmentTitle}
                onChangeText={setAssignmentTitle}
              />

              <Text style={styles.inputLabel}>Assignment Type</Text>
              <View style={styles.typeSelector}>
                {['Assignment', 'Quiz', 'Exam', 'Project'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      assignmentType === type && styles.typeOptionActive,
                    ]}
                    onPress={() => setAssignmentType(type)}>
                    <Text
                      style={[
                        styles.typeOptionText,
                        assignmentType === type && styles.typeOptionTextActive,
                      ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Course *</Text>
              <View style={styles.coursePicker}>
                {courses.map((course) => (
                  <TouchableOpacity
                    key={course.id}
                    style={[
                      styles.courseOption,
                      assignmentCourse === course.code && styles.courseOptionActive,
                    ]}
                    onPress={() => setAssignmentCourse(course.code)}>
                    <Text
                      style={[
                        styles.courseOptionText,
                        assignmentCourse === course.code && styles.courseOptionTextActive,
                      ]}>
                      {course.code}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Due Date *</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.gray400}
                value={assignmentDueDate}
                onChangeText={setAssignmentDueDate}
              />

              <Text style={styles.inputLabel}>Maximum Marks</Text>
              <TextInput
                style={styles.input}
                placeholder="100"
                placeholderTextColor={COLORS.gray400}
                keyboardType="numeric"
                value={assignmentMaxMarks}
                onChangeText={setAssignmentMaxMarks}
              />

              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Assignment instructions and details..."
                placeholderTextColor={COLORS.gray400}
                value={assignmentDescription}
                onChangeText={setAssignmentDescription}
                multiline
                numberOfLines={4}
              />

              <TouchableOpacity style={styles.createButton} onPress={handleCreateAssignment}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.white} />
                <Text style={styles.createButtonText}>Create Assignment</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.gray50 },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  statCard: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.gray600, marginTop: 4 },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '500', color: COLORS.gray600 },
  tabTextActive: { color: COLORS.primary, fontWeight: '600' },
  scrollContent: { padding: 16, paddingBottom: 80 },
  assignmentCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  overdueCard: { borderLeftWidth: 4, borderLeftColor: COLORS.red600 },
  assignmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  assignmentTypeContainer: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeText: { fontSize: 12, fontWeight: '600' },
  overdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.red100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  overdueText: { fontSize: 12, fontWeight: '600', color: COLORS.red600 },
  assignmentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  assignmentCourse: { fontSize: 14, color: COLORS.gray600, marginBottom: 12 },
  assignmentInfo: { marginBottom: 12 },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  infoText: { fontSize: 14, color: COLORS.gray600 },
  progressSection: { marginBottom: 12 },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: { fontSize: 12, color: COLORS.gray600 },
  progressValue: { fontSize: 12, fontWeight: '600', color: COLORS.gray900 },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.green600,
    borderRadius: 4,
  },
  assignmentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 13, color: COLORS.gray700 },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray400,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray400,
    marginTop: 8,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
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
  modalTitle: { fontSize: 20, fontWeight: '600', color: COLORS.gray900 },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 8,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    alignItems: 'center',
  },
  typeOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeOptionText: { fontSize: 14, color: COLORS.gray600, fontWeight: '500' },
  typeOptionTextActive: { color: COLORS.white, fontWeight: '600' },
  coursePicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  courseOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    backgroundColor: COLORS.gray50,
  },
  courseOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  courseOptionText: { fontSize: 14, color: COLORS.gray600, fontWeight: '500' },
  courseOptionTextActive: { color: COLORS.white, fontWeight: '600' },
  createButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    marginBottom: 20,
  },
  createButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AssignmentsPage;
