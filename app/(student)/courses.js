import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/Colors';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

// Will use real data from DataContext

const CoursesScreen = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserCourses, loading } = useData();
  
  const [activeFilter, setActiveFilter] = useState('current');
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCourseDetails, setShowCourseDetails] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      if (!loading && auth.userId) {
        const studentCourses = await getUserCourses(auth.userId);
        // Add additional properties for UI
        const enhancedCourses = studentCourses.map(course => ({
          ...course,
          title: course.name,
          term: course.semester || 'Semester VIII',
          instructor: course.teacher?.name || 'Unknown',
          grade: 'N/A', // Can be calculated from performance
          attendance: '90%', // Placeholder
          status: 'current', // All current for now
          progress: 75,
          assignmentsDone: 8,
          assignmentsTotal: 10,
          nextDeadline: { title: 'Assignment', dueDate: '2024-10-28', daysLeft: 5 },
          materials: [],
          announcements: [],
        }));
        setCourses(enhancedCourses);
      }
    };
    fetchCourses();
  }, [loading, auth.userId, getUserCourses]);

  const filteredCourses = courses.filter(course => course.status === activeFilter);

  const handleCoursePress = (course) => {
    setSelectedCourse(course);
    setShowCourseDetails(true);
  };

  const handleFilterPress = (filter) => {
    setActiveFilter(filter);
  };

  const handleViewMaterials = (materials) => {
    if (materials && materials.length > 0) {
      Alert.alert(
        'Course Materials',
        materials.map((m, i) => `${i + 1}. ${m.title} (${m.size})`).join('\n'),
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert('No Materials', 'No materials available for this course.');
    }
  };

  const handleViewAnnouncements = (announcements) => {
    if (announcements && announcements.length > 0) {
      Alert.alert(
        'Announcements',
        announcements.map((a, i) => `${i + 1}. ${a.title}\n   ${a.date} ${a.read ? '' : '(New)'}`).join('\n\n'),
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert('No Announcements', 'No announcements for this course.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Set the header title for this screen */}
      <Stack.Screen options={{ title: 'My Courses' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* --- Search and Filter --- */}
        <View style={styles.filterContainer}>
          <TouchableOpacity 
            style={[styles.filterButton, activeFilter === 'current' && styles.filterButtonActive]}
            onPress={() => handleFilterPress('current')}>
            <Text style={[styles.filterText, activeFilter === 'current' && styles.filterTextActive]}>Current</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterButton, activeFilter === 'completed' && styles.filterButtonActive]}
            onPress={() => handleFilterPress('completed')}>
            <Text style={[styles.filterText, activeFilter === 'completed' && styles.filterTextActive]}>Completed</Text>
          </TouchableOpacity>
        </View>

        {/* --- Course Cards --- */}
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => (
            <TouchableOpacity key={course.id} style={styles.courseCard} onPress={() => handleCoursePress(course)}>
              <View style={styles.cardHeader}>
                <View style={styles.cardInfo}>
                  <View style={styles.courseTitleRow}>
                    <Text style={styles.courseTitle}>{course.title}</Text>
                    {course.announcements && course.announcements.filter(a => !a.read).length > 0 && (
                      <View style={styles.newBadge}>
                        <Text style={styles.newBadgeText}>NEW</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.courseCode}>{course.code} • {course.instructor}</Text>
                  
                  {/* Progress Bar */}
                  {course.status === 'current' && (
                    <View style={styles.progressSection}>
                      <View style={styles.progressInfo}>
                        <Text style={styles.progressText}>Progress: {course.progress}%</Text>
                        <Text style={styles.assignmentText}>{course.assignmentsDone}/{course.assignmentsTotal} completed</Text>
                      </View>
                      <View style={styles.progressBarContainer}>
                        <View style={[styles.progressBar, { width: `${course.progress}%` }]} />
                      </View>
                    </View>
                  )}

                  {/* Next Deadline */}
                  {course.nextDeadline && course.status === 'current' && (
                    <View style={styles.deadlineBox}>
                      <Ionicons name="time-outline" size={14} color={COLORS.warning} />
                      <Text style={styles.deadlineText}>
                        {course.nextDeadline.title} - Due in {course.nextDeadline.daysLeft} days
                      </Text>
                    </View>
                  )}

                  {/* Quick Actions */}
                  {course.status === 'current' && (
                    <View style={styles.quickActions}>
                      <TouchableOpacity 
                        style={styles.quickActionBtn}
                        onPress={() => handleViewMaterials(course.materials)}>
                        <Ionicons name="folder-outline" size={14} color={COLORS.primary} />
                        <Text style={styles.quickActionText}>Materials ({course.materials?.length || 0})</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.quickActionBtn}
                        onPress={() => handleViewAnnouncements(course.announcements)}>
                        <Ionicons name="megaphone-outline" size={14} color={COLORS.primary} />
                        <Text style={styles.quickActionText}>Announcements</Text>
                        {course.announcements && course.announcements.filter(a => !a.read).length > 0 && (
                          <View style={styles.unreadDot} />
                        )}
                      </TouchableOpacity>
                    </View>
                  )}

                  <View style={styles.courseMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="people-outline" size={14} color={COLORS.gray600} />
                      <Text style={styles.metaText}>{course.students} students</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="school-outline" size={14} color={COLORS.gray600} />
                      <Text style={styles.metaText}>Grade: {course.grade}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="checkmark-circle-outline" size={14} color={COLORS.gray600} />
                      <Text style={styles.metaText}>{course.attendance}</Text>
                    </View>
                  </View>
                </View>
                <Ionicons name="chevron-forward-outline" size={20} color={COLORS.gray400} />
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="folder-open-outline" size={64} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No {activeFilter} courses found</Text>
          </View>
        )}
      </ScrollView>

      {/* --- Course Details Modal --- */}
      <Modal
        visible={showCourseDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCourseDetails(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedCourse && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedCourse.title}</Text>
                  <TouchableOpacity onPress={() => setShowCourseDetails(false)}>
                    <Ionicons name="close" size={28} color={COLORS.gray600} />
                  </TouchableOpacity>
                </View>
                <ScrollView>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Course Code</Text>
                    <Text style={styles.detailValue}>{selectedCourse.code}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Instructor</Text>
                    <Text style={styles.detailValue}>{selectedCourse.instructor}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Current Grade</Text>
                    <Text style={[styles.detailValue, { color: COLORS.primary, fontWeight: '600' }]}>{selectedCourse.grade}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Attendance</Text>
                    <Text style={styles.detailValue}>{selectedCourse.attendance}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Total Students</Text>
                    <Text style={styles.detailValue}>{selectedCourse.students}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Term</Text>
                    <Text style={styles.detailValue}>{selectedCourse.term}</Text>
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => {
                        setShowCourseDetails(false);
                        Alert.alert('View Syllabus', `Opening syllabus for ${selectedCourse.code}`);
                      }}>
                      <Ionicons name="document-text-outline" size={20} color={COLORS.white} />
                      <Text style={styles.actionButtonText}>View Syllabus</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.actionButton, { backgroundColor: COLORS.gray600 }]}
                      onPress={() => {
                        setShowCourseDetails(false);
                        Alert.alert('Assignments', `Viewing assignments for ${selectedCourse.title}`);
                      }}>
                      <Ionicons name="clipboard-outline" size={20} color={COLORS.white} />
                      <Text style={styles.actionButtonText}>Assignments</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </>
            )}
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
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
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
    fontSize: 14,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  courseCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardInfo: {
    flex: 1,
    marginRight: 8,
  },
  courseTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
  },
  newBadge: {
    backgroundColor: COLORS.warning,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  newBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  courseCode: {
    fontSize: 14,
    color: COLORS.gray500,
    marginBottom: 8,
  },
  progressSection: {
    marginTop: 12,
    marginBottom: 8,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  assignmentText: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: COLORS.gray200,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  deadlineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningLightest,
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 8,
    gap: 6,
  },
  deadlineText: {
    fontSize: 12,
    color: COLORS.warning,
    fontWeight: '500',
    flex: 1,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 8,
  },
  quickActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  quickActionText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '500',
  },
  unreadDot: {
    width: 6,
    height: 6,
    backgroundColor: COLORS.warning,
    borderRadius: 3,
    marginLeft: 2,
  },
  courseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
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
  emptyStateText: {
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
    marginRight: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.gray900,
    fontWeight: '500',
  },
  actionButtons: {
    marginTop: 24,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CoursesScreen;
