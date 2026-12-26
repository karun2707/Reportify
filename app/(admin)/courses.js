import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
  gray700: '#334155',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  blue600: '#2563eb',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  orange600: '#ea580c',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
  red100: '#fee2e2',
  red600: '#dc2626',
  yellow100: '#fef9c3',
  yellow600: '#ca8a04',
};

const AdminCoursesPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserCourses, getAllUsers, loading } = useData();
  
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCourse, setNewCourse] = useState({
    code: '',
    name: '',
    department: '',
    semester: '',
    teacherId: '',
    schedule: '',
    room: '',
    totalClasses: ''
  });
  const [teachers, setTeachers] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    loadCourseData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [courses, searchQuery]);

  const loadCourseData = async () => {
    if (loading) return;
    
    setLoadingData(true);
    try {
      // Load all users to get teachers
      const allUsers = await getAllUsers();
      const teachersList = allUsers.filter(user => user.role === 'teacher');
      setTeachers(teachersList);
      
      // Load courses for all teachers
      let allCourses = [];
      for (const teacher of teachersList) {
        const teacherCourses = await getUserCourses(teacher.id);
        allCourses = [...allCourses, ...teacherCourses];
      }
      
      setCourses(allCourses);
    } catch (error) {
      console.error('Error loading course data:', error);
      Alert.alert('Error', 'Failed to load course data');
    } finally {
      setLoadingData(false);
    }
  };

  const applyFilters = () => {
    if (!searchQuery.trim()) {
      setFilteredCourses(courses);
      return;
    }
    
    const query = searchQuery.toLowerCase();
    const filtered = courses.filter(course =>
      course.code.toLowerCase().includes(query) ||
      course.name.toLowerCase().includes(query) ||
      course.department.toLowerCase().includes(query) ||
      course.semester.toLowerCase().includes(query)
    );
    
    setFilteredCourses(filtered);
  };

  const createCourse = async () => {
    if (!newCourse.code || !newCourse.name || !newCourse.teacherId) {
      Alert.alert('Error', 'Please fill in required fields: Code, Name, and Teacher');
      return;
    }

    try {
      // In a real app, this would call an API to create the course
      const courseData = {
        ...newCourse,
        id: `c${Date.now()}`,
        totalClasses: parseInt(newCourse.totalClasses) || 0,
        studentIds: []
      };
      
      // Add to local state (in real app, would save to backend)
      setCourses([...courses, courseData]);
      setFilteredCourses([...courses, courseData]);
      
      Alert.alert('Success', 'Course created successfully!');
      setShowCreateModal(false);
      setNewCourse({
        code: '',
        name: '',
        department: '',
        semester: '',
        teacherId: '',
        schedule: '',
        room: '',
        totalClasses: ''
      });
    } catch (error) {
      console.error('Error creating course:', error);
      Alert.alert('Error', 'Failed to create course');
    }
  };

  const deleteCourse = (courseId) => {
    Alert.alert(
      'Delete Course',
      'Are you sure you want to delete this course? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedCourses = courses.filter(course => course.id !== courseId);
            setCourses(updatedCourses);
            setFilteredCourses(updatedCourses);
            Alert.alert('Success', 'Course deleted successfully!');
          },
        },
      ]
    );
  };

  const updateCourse = (courseId, updates) => {
    const updatedCourses = courses.map(course =>
      course.id === courseId ? { ...course, ...updates } : course
    );
    setCourses(updatedCourses);
    setFilteredCourses(updatedCourses);
    Alert.alert('Success', 'Course updated successfully!');
  };

  const getTeacherName = (teacherId) => {
    const teacher = teachers.find(t => t.id === teacherId);
    return teacher ? teacher.name : 'Unknown Teacher';
  };

  const CourseCard = ({ course }) => (
    <View style={styles.courseCard}>
      <View style={styles.courseHeader}>
        <Text style={styles.courseCode}>{course.code}</Text>
        <View style={styles.courseActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setSelectedCourse(course);
              setShowCourseModal(true);
            }}
          >
            <Ionicons name="information-circle-outline" size={20} color={COLORS.blue600} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setSelectedCourse(course);
              setShowCourseModal(true);
            }}
          >
            <Ionicons name="create-outline" size={20} color={COLORS.orange600} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => deleteCourse(course.id)}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.red600} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.courseName}>{course.name}</Text>
      <Text style={styles.courseDepartment}>{course.department}</Text>
      <View style={styles.courseInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="briefcase-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.infoText}>{getTeacherName(course.teacherId)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.infoText}>{course.semester}</Text>
        </View>
      </View>
      <View style={styles.courseDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Schedule:</Text>
          <Text style={styles.detailValue}>{course.schedule || 'Not set'}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Room:</Text>
          <Text style={styles.detailValue}>{course.room || 'Not set'}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Students:</Text>
          <Text style={styles.detailValue}>{course.studentIds?.length || 0}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Course Management',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
          headerRight: () => (
            <TouchableOpacity onPress={() => setShowCreateModal(true)}>
              <Ionicons name="add-circle-outline" size={24} color={COLORS.white} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray400} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search courses..."
            placeholderTextColor={COLORS.gray400}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Stats Summary */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="book-outline" size={24} color={COLORS.blue600} />
            <Text style={styles.statValue}>{filteredCourses.length}</Text>
            <Text style={styles.statLabel}>Total Courses</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={24} color={COLORS.green600} />
            <Text style={styles.statValue}>
              {filteredCourses.reduce((sum, course) => sum + (course.studentIds?.length || 0), 0)}
            </Text>
            <Text style={styles.statLabel}>Total Students</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="briefcase-outline" size={24} color={COLORS.orange600} />
            <Text style={styles.statValue}>{teachers.length}</Text>
            <Text style={styles.statLabel}>Teachers</Text>
          </View>
        </View>

        {/* Courses List */}
        <Text style={styles.sectionTitle}>All Courses ({filteredCourses.length})</Text>
        {filteredCourses.length > 0 ? (
          <View style={styles.coursesList}>
            {filteredCourses.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={64} color={COLORS.gray400} />
            <Text style={styles.emptyText}>No courses found</Text>
            <Text style={styles.emptySubtext}>Create your first course to get started</Text>
          </View>
        )}
      </ScrollView>

      {/* Course Details/Edit Modal */}
      {selectedCourse && (
        <Modal
          visible={showCourseModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowCourseModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedCourse.code} - {selectedCourse.name}</Text>
                <TouchableOpacity onPress={() => setShowCourseModal(false)}>
                  <Ionicons name="close" size={28} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>

              <ScrollView>
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Course Information</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Course Code:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.code}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Course Name:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.name}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Department:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.department}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Semester:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.semester}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Teacher:</Text>
                    <Text style={styles.infoValue}>{getTeacherName(selectedCourse.teacherId)}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Schedule:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.schedule || 'Not set'}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Room:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.room || 'Not set'}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Total Classes:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.totalClasses || 0}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Enrolled Students:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.studentIds?.length || 0}</Text>
                  </View>
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.actionButtonModal, { backgroundColor: COLORS.orange600 }]}
                    onPress={() => {
                      // Edit course functionality
                      setNewCourse({
                        code: selectedCourse.code,
                        name: selectedCourse.name,
                        department: selectedCourse.department,
                        semester: selectedCourse.semester,
                        teacherId: selectedCourse.teacherId,
                        schedule: selectedCourse.schedule,
                        room: selectedCourse.room,
                        totalClasses: selectedCourse.totalClasses.toString()
                      });
                      setShowCourseModal(false);
                      setShowCreateModal(true);
                    }}
                  >
                    <Ionicons name="create-outline" size={20} color={COLORS.white} />
                    <Text style={styles.actionButtonText}>Edit Course</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.actionButtonModal, { backgroundColor: COLORS.red600 }]}
                    onPress={() => {
                      deleteCourse(selectedCourse.id);
                      setShowCourseModal(false);
                    }}
                  >
                    <Ionicons name="trash-outline" size={20} color={COLORS.white} />
                    <Text style={styles.actionButtonText}>Delete Course</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* Create Course Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedCourse ? 'Edit Course' : 'Create New Course'}
              </Text>
              <TouchableOpacity onPress={() => {
                setShowCreateModal(false);
                setSelectedCourse(null);
              }}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Course Details</Text>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Course Code *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter course code (e.g., CS101)"
                    value={newCourse.code}
                    onChangeText={(text) => setNewCourse({...newCourse, code: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Course Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter course name"
                    value={newCourse.name}
                    onChangeText={(text) => setNewCourse({...newCourse, name: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Department</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter department"
                    value={newCourse.department}
                    onChangeText={(text) => setNewCourse({...newCourse, department: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Semester</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter semester (e.g., Fall 2024)"
                    value={newCourse.semester}
                    onChangeText={(text) => setNewCourse({...newCourse, semester: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Teacher *</Text>
                  <View style={styles.picker}>
                    <TouchableOpacity
                      style={styles.pickerButton}
                      onPress={() => {
                        // In a real app, this would show a picker
                        Alert.alert(
                          'Select Teacher',
                          '',
                          teachers.map(teacher => ({
                            text: teacher.name,
                            onPress: () => setNewCourse({...newCourse, teacherId: teacher.id})
                          })).concat([{text: 'Cancel', style: 'cancel'}])
                        );
                      }}
                    >
                      <Text style={styles.pickerText}>
                        {newCourse.teacherId ? getTeacherName(newCourse.teacherId) : 'Select teacher'}
                      </Text>
                      <Ionicons name="chevron-down" size={20} color={COLORS.gray600} />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Schedule</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter schedule (e.g., Mon/Wed 10:00-11:30 AM)"
                    value={newCourse.schedule}
                    onChangeText={(text) => setNewCourse({...newCourse, schedule: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Room</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter room number"
                    value={newCourse.room}
                    onChangeText={(text) => setNewCourse({...newCourse, room: text})}
                  />
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Total Classes</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter total number of classes"
                    value={newCourse.totalClasses}
                    onChangeText={(text) => setNewCourse({...newCourse, totalClasses: text})}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.actionButtonModal, { backgroundColor: COLORS.green600 }]}
                onPress={createCourse}
              >
                <Ionicons name="save-outline" size={20} color={COLORS.white} />
                <Text style={styles.actionButtonText}>
                  {selectedCourse ? 'Update Course' : 'Create Course'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.gray900,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
  },
  coursesList: {
    gap: 12,
  },
  courseCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.blue600,
  },
  courseActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  courseDepartment: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  courseInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  courseDetails: {
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    paddingTop: 12,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray600,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray400,
    marginTop: 4,
    textAlign: 'center',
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
    maxHeight: '80%',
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
  },
  modalSection: {
    marginBottom: 20,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
    textAlign: 'right',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  actionButtonModal: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: COLORS.gray900,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  picker: {
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  pickerText: {
    fontSize: 16,
    color: COLORS.gray900,
  },
});

export default AdminCoursesPage;