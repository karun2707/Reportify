import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const ProgressTracking = () => {
  const [students, setStudents] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [currentAssessment, setCurrentAssessment] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for students and assessments
  useEffect(() => {
    const mockStudents = [
      {
        id: '1',
        firstName: 'Emma',
        lastName: 'Johnson',
        studentId: 'S001',
        overallGrade: 'A',
        overallPercentage: 92,
        attendanceRate: 95,
        assignmentsCompleted: 18,
        assignmentsTotal: 20,
        recentActivity: 'Submitted essay on Renaissance Art',
        lastActive: new Date(Date.now() - 3600000),
        subjects: [
          { name: 'Mathematics', grade: 'A-', percentage: 90 },
          { name: 'Science', grade: 'B+', percentage: 87 },
          { name: 'English', grade: 'A', percentage: 94 },
          { name: 'History', grade: 'A-', percentage: 91 }
        ],
        progressTrend: 'improving'
      },
      {
        id: '2',
        firstName: 'Michael',
        lastName: 'Chen',
        studentId: 'S002',
        overallGrade: 'B+',
        overallPercentage: 86,
        attendanceRate: 89,
        assignmentsCompleted: 17,
        assignmentsTotal: 20,
        recentActivity: 'Took science quiz',
        lastActive: new Date(Date.now() - 7200000),
        subjects: [
          { name: 'Mathematics', grade: 'B', percentage: 83 },
          { name: 'Science', grade: 'A-', percentage: 91 },
          { name: 'English', grade: 'B+', percentage: 87 },
          { name: 'History', grade: 'B', percentage: 82 }
        ],
        progressTrend: 'stable'
      },
      {
        id: '3',
        firstName: 'Sophia',
        lastName: 'Rodriguez',
        studentId: 'S003',
        overallGrade: 'A-',
        overallPercentage: 89,
        attendanceRate: 92,
        assignmentsCompleted: 19,
        assignmentsTotal: 20,
        recentActivity: 'Participated in class discussion',
        lastActive: new Date(Date.now() - 1800000),
        subjects: [
          { name: 'Mathematics', grade: 'A', percentage: 93 },
          { name: 'Science', grade: 'B+', percentage: 86 },
          { name: 'English', grade: 'A-', percentage: 90 },
          { name: 'History', grade: 'A', percentage: 94 }
        ],
        progressTrend: 'improving'
      }
    ];

    const mockAssessments = [
      {
        id: '1',
        title: 'Algebra II Midterm Exam',
        subject: 'Mathematics',
        type: 'Exam',
        dueDate: new Date(Date.now() - 86400000),
        assignedDate: new Date(Date.now() - 172800000),
        totalPoints: 100,
        averageScore: 82,
        completed: 22,
        total: 24,
        status: 'graded'
      },
      {
        id: '2',
        title: 'Biology Lab Report',
        subject: 'Science',
        type: 'Project',
        dueDate: new Date(Date.now() + 86400000),
        assignedDate: new Date(Date.now() - 86400000),
        totalPoints: 50,
        averageScore: 45,
        completed: 18,
        total: 28,
        status: 'in-progress'
      },
      {
        id: '3',
        title: 'History Essay',
        subject: 'Social Studies',
        type: 'Essay',
        dueDate: new Date(Date.now() - 172800000),
        assignedDate: new Date(Date.now() - 259200000),
        totalPoints: 75,
        averageScore: 68,
        completed: 20,
        total: 22,
        status: 'graded'
      }
    ];

    setStudents(mockStudents);
    setAssessments(mockAssessments);
    setLoading(false);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         student.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         student.studentId.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'improving':
        return 'trending-up';
      case 'declining':
        return 'trending-down';
      default:
        return 'remove';
    }
  };

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'improving':
        return COLORS.green600;
      case 'declining':
        return COLORS.red600;
      default:
        return COLORS.gray600;
    }
  };

  const getGradeColor = (grade) => {
    if (!grade || typeof grade !== 'string') return COLORS.red600;
    if (grade.startsWith('A')) return COLORS.green600;
    if (grade.startsWith('B')) return COLORS.blue600;
    if (grade.startsWith('C')) return COLORS.orange600;
    return COLORS.red600;
  };

  const StudentItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.studentItem}
      onPress={() => {
        setCurrentStudent(item);
        setShowStudentModal(true);
      }}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {item.firstName.charAt(0)}{item.lastName.charAt(0)}
        </Text>
      </View>
      
      <View style={styles.studentInfo}>
        <View style={styles.studentHeader}>
          <Text style={styles.studentName}>{item.firstName} {item.lastName}</Text>
          <Text style={styles.studentId}>{item.studentId}</Text>
        </View>
        
        <View style={styles.studentStats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Overall Grade</Text>
            <Text style={[styles.statValue, { color: getGradeColor(item.overallGrade) }]}>
              {item.overallGrade} ({item.overallPercentage}%)
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Attendance</Text>
            <Text style={[styles.statValue, { color: item.attendanceRate >= 90 ? COLORS.green600 : item.attendanceRate >= 80 ? COLORS.orange600 : COLORS.red600 }]}>
              {item.attendanceRate}%
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Assignments</Text>
            <Text style={styles.statValue}>
              {item.assignmentsCompleted}/{item.assignmentsTotal}
            </Text>
          </View>
        </View>
        
        <View style={styles.trendRow}>
          <Ionicons 
            name={getTrendIcon(item.progressTrend)} 
            size={16} 
            color={getTrendColor(item.progressTrend)} 
          />
          <Text style={[styles.trendText, { color: getTrendColor(item.progressTrend) }]}>
            {item.progressTrend.charAt(0).toUpperCase() + item.progressTrend.slice(1)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const SubjectProgress = ({ subject }) => (
    <View style={styles.subjectProgress}>
      <View style={styles.subjectHeader}>
        <Text style={styles.subjectName}>{subject.name}</Text>
        <Text style={[styles.subjectGrade, { color: getGradeColor(subject.grade) }]}>
          {subject.grade} ({subject.percentage}%)
        </Text>
      </View>
      
      <View style={styles.progressBar}>
        <View 
          style={[
            styles.progressFill, 
            { 
              width: `${subject.percentage}%`,
              backgroundColor: subject.percentage >= 90 ? COLORS.green600 : 
                             subject.percentage >= 80 ? COLORS.blue600 : 
                             subject.percentage >= 70 ? COLORS.orange600 : COLORS.red600
            }
          ]} 
        />
      </View>
    </View>
  );

  const AssessmentItem = ({ item }) => {
    if (!item) return null;
    
    return (
    <TouchableOpacity 
      style={styles.assessmentItem}
      onPress={() => {
        setCurrentAssessment(item);
        setShowAssessmentModal(true);
      }}
    >
      <View style={styles.assessmentHeader}>
        <Text style={styles.assessmentTitle}>{item.title || 'Untitled Assessment'}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'graded' ? COLORS.green600 : item.status === 'in-progress' ? COLORS.orange600 : COLORS.blue600 }]}>
          <Text style={styles.statusText}>{item.status || 'N/A'}</Text>
        </View>
      </View>
      
      <Text style={styles.assessmentSubject}>{item.subject || 'No Subject'} • {item.type || 'N/A'}</Text>
      
      <View style={styles.assessmentStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Avg Score</Text>
          <Text style={styles.statValue}>{item.averageScore || 0}/{item.totalPoints || 0}</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Completed</Text>
          <Text style={styles.statValue}>{item.completed || 0}/{item.total || 0}</Text>
        </View>
      </View>
      
      <View style={styles.assessmentMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>
            Due: {item.dueDate ? item.dueDate.toLocaleDateString() : 'N/A'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Student Progress Tracking</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => Alert.alert('Create Assessment', 'Creating a new assessment...')}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>New Assessment</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={COLORS.gray500} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search students..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'overview' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'overview' && styles.activeTabText
          ]}>
            Students
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{filteredStudents.length}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'assessments' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('assessments')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'assessments' && styles.activeTabText
          ]}>
            Assessments
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{assessments.length}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {activeTab === 'overview' ? (
        <FlatList
          data={filteredStudents}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <StudentItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          data={assessments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <AssessmentItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Student Details Modal */}
      <Modal
        visible={showStudentModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStudentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {currentStudent?.firstName} {currentStudent?.lastName}
              </Text>
              <TouchableOpacity onPress={() => setShowStudentModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.studentDetails}>
                <View style={styles.avatarLarge}>
                  <Text style={styles.avatarLargeText}>
                    {currentStudent?.firstName?.charAt(0)}{currentStudent?.lastName?.charAt(0)}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Student ID:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.studentId || 'N/A'}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Overall Grade:</Text>
                  <Text style={[styles.detailValue, { color: getGradeColor(currentStudent?.overallGrade) }]}>
                    {currentStudent?.overallGrade || 'N/A'} ({currentStudent?.overallPercentage || 0}%)
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Attendance Rate:</Text>
                  <Text style={[styles.detailValue, { color: currentStudent?.attendanceRate >= 90 ? COLORS.green600 : currentStudent?.attendanceRate >= 80 ? COLORS.orange600 : COLORS.red600 }]}>
                    {currentStudent?.attendanceRate || 0}%
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Assignments Completed:</Text>
                  <Text style={styles.detailValue}>
                    {currentStudent?.assignmentsCompleted || 0}/{currentStudent?.assignmentsTotal || 0}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Recent Activity:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.recentActivity || 'No activity'}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Last Active:</Text>
                  <Text style={styles.detailValue}>
                    {currentStudent?.lastActive ? currentStudent.lastActive.toLocaleString() : 'N/A'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Subject Progress</Text>
                {currentStudent?.subjects && currentStudent.subjects.length > 0 ? (
                  currentStudent.subjects.map((subject, index) => (
                    <SubjectProgress key={index} subject={subject} />
                  ))
                ) : (
                  <Text style={styles.noDataText}>No subject data available</Text>
                )}
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => Alert.alert('View Reports', 'Viewing detailed reports...')}
                >
                  <Ionicons name="document-text-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>View Reports</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.contactButton}
                  onPress={() => Alert.alert('Contact', 'Contacting parent...')}
                >
                  <Ionicons name="mail-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Contact Parent</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Assessment Details Modal */}
      <Modal
        visible={showAssessmentModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAssessmentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentAssessment?.title}</Text>
              <TouchableOpacity onPress={() => setShowAssessmentModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.assessmentDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Subject:</Text>
                  <Text style={styles.detailValue}>{currentAssessment?.subject}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type:</Text>
                  <Text style={styles.detailValue}>{currentAssessment?.type || 'N/A'}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Assigned:</Text>
                  <Text style={styles.detailValue}>
                    {currentAssessment?.assignedDate ? currentAssessment.assignedDate.toLocaleDateString() : 'N/A'}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Due Date:</Text>
                  <Text style={styles.detailValue}>
                    {currentAssessment?.dueDate ? currentAssessment.dueDate.toLocaleDateString() : 'N/A'}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total Points:</Text>
                  <Text style={styles.detailValue}>{currentAssessment?.totalPoints || 0}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Average Score:</Text>
                  <Text style={styles.detailValue}>
                    {currentAssessment?.averageScore || 0}/{currentAssessment?.totalPoints || 0}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={[styles.detailValue, { color: currentAssessment?.status === 'graded' ? COLORS.green600 : currentAssessment?.status === 'in-progress' ? COLORS.orange600 : COLORS.blue600 }]}>
                    {currentAssessment?.status || 'N/A'}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Completed:</Text>
                  <Text style={styles.detailValue}>
                    {currentAssessment?.completed || 0}/{currentAssessment?.total || 0}
                  </Text>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => Alert.alert('View Results', 'Viewing assessment results...')}
                >
                  <Ionicons name="stats-chart-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>View Results</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => Alert.alert('Edit Assessment', 'Editing assessment...')}
                >
                  <Ionicons name="create-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Edit</Text>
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  searchIcon: {
    marginLeft: 12,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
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
  studentItem: {
    flexDirection: 'row',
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.blue600,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  studentInfo: {
    flex: 1,
  },
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
  },
  studentId: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  studentStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.gray600,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.black,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 12,
    marginLeft: 4,
  },
  assessmentItem: {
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
  assessmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  assessmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  assessmentSubject: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  assessmentStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  assessmentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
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
  studentDetails: {
    padding: 16,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.blue600,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  avatarLargeText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '600',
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
  subjectProgress: {
    marginBottom: 16,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.black,
  },
  subjectGrade: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue600,
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.green600,
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.orange600,
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
  assessmentDetails: {
    padding: 16,
  },
  noDataText: {
    fontSize: 14,
    color: COLORS.gray600,
    textAlign: 'center',
    paddingVertical: 20,
  },
});

export default ProgressTracking;