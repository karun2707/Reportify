import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Image,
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
  blue600: '#2563eb',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
  red100: '#fee2e2',
  red600: '#dc2626',
};



const CoursesPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserCourses, getPerformance, loading } = useData();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [showQuickActionsModal, setShowQuickActionsModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [sortBy, setSortBy] = useState('name'); // name, students, performance
  const [filterSemester, setFilterSemester] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // grid, list, compact

  // Filter and sort courses whenever courses, searchQuery, sortBy, or filterSemester changes
  useEffect(() => {
    let result = [...courses];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(course => 
        course.name.toLowerCase().includes(query) || 
        course.code.toLowerCase().includes(query)
      );
    }
    
    // Apply semester filter
    if (filterSemester !== 'all') {
      result = result.filter(course => course.semester === filterSemester);
    }
    
    // Apply sorting
    result.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else if (sortBy === 'students') {
        return (b.students?.length || 0) - (a.students?.length || 0);
      } else if (sortBy === 'performance') {
        return (b.avgGrade || 0) - (a.avgGrade || 0);
      }
      return 0;
    });
    
    setFilteredCourses(result);
  }, [courses, searchQuery, sortBy, filterSemester]);

  useEffect(() => {
    const fetchCourses = async () => {
      if (!loading && auth.userId) {
        try {
          const teacherCourses = await getUserCourses(auth.userId);
          const coursesWithMetrics = [];
          for (const course of teacherCourses) {
            const metrics = await calculateCourseMetrics(course);
            coursesWithMetrics.push({ ...course, ...metrics });
          }
          setCourses(coursesWithMetrics);
          setFilteredCourses(coursesWithMetrics);
        } catch (error) {
          console.error('Error fetching courses:', error);
        }
      }
    };
    fetchCourses();
  }, [loading, auth.userId]);

  const calculateCourseMetrics = async (course) => {
    if (!course.students || course.students.length === 0) {
      return {
        avgGrade: 0,
        avgAttendance: 0,
        atRiskCount: 0,
        topPerformers: 0,
        completionRate: 0,
      };
    }

    let totalGrade = 0;
    let totalAttendance = 0;
    let gradeCount = 0;
    let attendanceCount = 0;
    let atRisk = 0;
    let topPerformers = 0;

    for (const student of course.students) {
      const performance = await getPerformance(student.id, course.id);
      if (performance) {
        // Calculate average grade
        const grades = [
          performance.cat1,
          performance.cat2,
          performance.cat3,
          performance.assignment1,
          performance.assignment2,
          performance.quiz1,
          performance.quiz2,
        ].filter(g => g !== null && g !== undefined);

        if (grades.length > 0) {
          const studentAvg = grades.reduce((sum, g) => sum + g, 0) / grades.length;
          totalGrade += studentAvg;
          gradeCount++;
          
          if (studentAvg < 75) atRisk++;
          if (studentAvg >= 90) topPerformers++;
        }

        // Calculate attendance
        if (performance.attendance) {
          totalAttendance += performance.attendance;
          attendanceCount++;
          if (performance.attendance < 75) atRisk++;
        }
      }
    }

    return {
      avgGrade: gradeCount > 0 ? (totalGrade / gradeCount).toFixed(1) : 0,
      avgAttendance: attendanceCount > 0 ? (totalAttendance / attendanceCount).toFixed(1) : 0,
      atRiskCount: atRisk,
      topPerformers: topPerformers,
      completionRate: ((gradeCount / course.students.length) * 100).toFixed(0),
    };
  };

  const handleCoursePress = (course) => {
    setSelectedCourse(course);
    setShowRosterModal(true);
  };

  const handleQuickActions = (course) => {
    setSelectedCourse(course);
    setShowQuickActionsModal(true);
  };

  const handleViewRoster = () => {
    setShowRosterModal(false);
    // Roster is already visible in the modal
  };

  const handleStudentPress = (student) => {
    setShowRosterModal(false);
    // Navigate to Student Analytics with student data
    Alert.alert(
      'Student Analytics',
      `Opening analytics for ${student.name} (Roll No: ${student.rollNo})`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'View Analytics',
          onPress: () => {
            router.push({
              pathname: '/(admin)/analytics',
              params: { studentId: student.id, studentName: student.name, studentRollNo: student.rollNo },
            });
          },
        },
      ]
    );
  };

  const handlePostAnnouncement = () => {
    if (!selectedCourse) return;
    const courseCode = selectedCourse.code;
    const courseName = selectedCourse.name;
    setShowRosterModal(false);
    Alert.alert(
      'Post Announcement',
      `Post announcement to ${courseCode} - ${courseName}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: () => {
            router.push('/(teacher)/messages');
          },
        },
      ]
    );
  };

  const handleBulkAction = (action) => {
    Alert.alert(
      'Bulk Action',
      `Performing ${action} for ${filteredCourses.length} courses`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: () => {
            Alert.alert('Success', `${action} completed for ${filteredCourses.length} courses`);
            setShowFilterModal(false);
          },
        },
      ]
    );
  };

  const exportCourseRoster = (course) => {
    Alert.alert(
      'Export Roster',
      `Exporting roster for ${course.code} - ${course.name}\n\nThis will generate a CSV file with student names, roll numbers, and contact information.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            // In a real app, this would generate and download a CSV
            Alert.alert('Success', 'Roster exported successfully!\n\nFile: course_roster.csv');
          },
        },
      ]
    );
  };

  const getGradeColor = (grade) => {
    if (grade >= 90) return COLORS.green600;
    if (grade >= 75) return COLORS.primary;
    return COLORS.red600;
  };

  const getAttendanceColor = (attendance) => {
    if (attendance >= 90) return COLORS.green600;
    if (attendance >= 75) return COLORS.primary;
    return COLORS.red600;
  };

  const renderGridCourses = (courses) => {
    return courses.map((course) => (
      <TouchableOpacity
        key={course.id}
        style={styles.courseCard}
        onPress={() => handleCoursePress(course)}>
        <View style={styles.courseHeader}>
          <View style={styles.courseCodeBadge}>
            <Text style={styles.courseCodeText}>{course.code}</Text>
          </View>
          <View style={styles.studentCountBadge}>
            <Ionicons name="people-outline" size={14} color={COLORS.primary} />
            <Text style={styles.studentCountText}>{course.students?.length || 0}</Text>
          </View>
        </View>

        <Text style={styles.courseName}>{course.name}</Text>
        <Text style={styles.courseSemester}>{course.semester}</Text>

        <View style={styles.courseDetails}>
          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={16} color={COLORS.gray600} />
            <Text style={styles.detailText}>{course.schedule}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="location-outline" size={16} color={COLORS.gray600} />
            <Text style={styles.detailText}>{course.room}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="business-outline" size={16} color={COLORS.gray600} />
            <Text style={styles.detailText}>{course.department}</Text>
          </View>
        </View>

        <View style={styles.courseMetrics}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Avg Grade</Text>
            <Text style={[styles.metricValue, { color: getGradeColor(course.avgGrade) }]}>
              {course.avgGrade || '--'}%
            </Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Attendance</Text>
            <Text style={[styles.metricValue, { color: getAttendanceColor(course.avgAttendance) }]}>              
              {course.avgAttendance || '--'}%
            </Text>
          </View>
        </View>

        <View style={styles.courseFooter}>
          <View style={styles.footerBadge}>
            <Ionicons name="warning-outline" size={14} color={COLORS.red600} />
            <Text style={styles.footerBadgeText}>{course.atRiskCount || 0}</Text>
          </View>
          <View style={[styles.footerBadge, { backgroundColor: COLORS.green100 }]}>            
            <Ionicons name="star-outline" size={14} color={COLORS.green600} />
            <Text style={[styles.footerBadgeText, { color: COLORS.green600 }]}>{course.topPerformers || 0}</Text>
          </View>
          <TouchableOpacity 
            style={styles.quickAction}
            onPress={(e) => {
              e.stopPropagation();
              handleQuickActions(course);
            }}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.gray600} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    ));
  };

  const renderListCourses = (courses) => {
    return courses.map((course) => (
      <TouchableOpacity
        key={course.id}
        style={styles.listCourseCard}
        onPress={() => handleCoursePress(course)}>
        <View style={styles.listCourseHeader}>
          <View style={styles.listCourseInfo}>
            <Text style={styles.listCourseCode}>{course.code}</Text>
            <Text style={styles.listCourseName}>{course.name}</Text>
            <Text style={styles.listCourseSemester}>{course.semester}</Text>
          </View>
          <View style={styles.listCourseStats}>
            <View style={styles.listStat}>
              <Text style={styles.listStatValue}>{course.students?.length || 0}</Text>
              <Text style={styles.listStatLabel}>Students</Text>
            </View>
            <View style={styles.listStat}>
              <Text style={[styles.listStatValue, { color: getGradeColor(course.avgGrade) }]}>                
                {course.avgGrade || '--'}%
              </Text>
              <Text style={styles.listStatLabel}>Grade</Text>
            </View>
            <View style={styles.listStat}>
              <Text style={[styles.listStatValue, { color: getAttendanceColor(course.avgAttendance) }]}>                
                {course.avgAttendance || '--'}%
              </Text>
              <Text style={styles.listStatLabel}>Attendance</Text>
            </View>
          </View>
        </View>
        <View style={styles.listCourseFooter}>
          <Text style={styles.listCourseSchedule}>
            <Ionicons name="time-outline" size={14} color={COLORS.gray600} /> {course.schedule}
          </Text>
          <Text style={styles.listCourseRoom}>
            <Ionicons name="location-outline" size={14} color={COLORS.gray600} /> {course.room}
          </Text>
          <Text style={styles.listCourseDepartment}>
            <Ionicons name="business-outline" size={14} color={COLORS.gray600} /> {course.department}
          </Text>
          <View style={styles.listBadges}>
            <View style={styles.listBadge}>
              <Ionicons name="warning-outline" size={12} color={COLORS.red600} />
              <Text style={styles.listBadgeText}>{course.atRiskCount || 0}</Text>
            </View>
            <View style={[styles.listBadge, { backgroundColor: COLORS.green100 }]}>              
              <Ionicons name="star-outline" size={12} color={COLORS.green600} />
              <Text style={[styles.listBadgeText, { color: COLORS.green600 }]}>{course.topPerformers || 0}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    ));
  };

  const renderCompactCourses = (courses) => {
    return courses.map((course) => (
      <TouchableOpacity
        key={course.id}
        style={styles.compactCourseCard}
        onPress={() => handleCoursePress(course)}>
        <View style={styles.compactCourseHeader}>
          <View style={styles.compactCourseCodeBadge}>
            <Text style={styles.compactCourseCode}>{course.code}</Text>
          </View>
          <View style={styles.compactCourseStats}>
            <View style={styles.compactStat}>
              <Ionicons name="people-outline" size={14} color={COLORS.gray600} />
              <Text style={styles.compactStatValue}>{course.students?.length || 0}</Text>
            </View>
            <View style={styles.compactStat}>
              <Ionicons name="school-outline" size={14} color={getGradeColor(course.avgGrade)} />
              <Text style={[styles.compactStatValue, { color: getGradeColor(course.avgGrade) }]}>                
                {course.avgGrade || '--'}
              </Text>
            </View>
          </View>
        </View>
        <Text style={styles.compactCourseName} numberOfLines={1}>{course.name}</Text>
        <Text style={styles.compactCourseDepartment} numberOfLines={1}>{course.department}</Text>
        <View style={styles.compactBadges}>
          <View style={styles.compactBadge}>
            <Ionicons name="warning-outline" size={10} color={COLORS.red600} />
            <Text style={styles.compactBadgeText}>{course.atRiskCount || 0}</Text>
          </View>
          <View style={[styles.compactBadge, { backgroundColor: COLORS.green100 }]}>            
            <Ionicons name="star-outline" size={10} color={COLORS.green600} />
            <Text style={[styles.compactBadgeText, { color: COLORS.green600 }]}>{course.topPerformers || 0}</Text>
          </View>
        </View>
      </TouchableOpacity>
    ));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={
          {
            title: 'Course Management',
            headerStyle: { backgroundColor: COLORS.primary },
            headerTintColor: COLORS.white,
            headerTitleStyle: { fontWeight: 'bold' },
            headerRight: () => (
              <TouchableOpacity onPress={() => setShowFilterModal(true)}>
                <Ionicons name="filter-outline" size={24} color={COLORS.white} />
              </TouchableOpacity>
            ),
          }
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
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
          <TouchableOpacity onPress={() => setViewMode(viewMode === 'grid' ? 'list' : viewMode === 'list' ? 'compact' : 'grid')}>
            <Ionicons 
              name={viewMode === 'grid' ? "list-outline" : viewMode === 'list' ? "grid-outline" : "apps-outline"} 
              size={20} 
              color={COLORS.gray600} 
            />
          </TouchableOpacity>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{courses.length}</Text>
            <Text style={styles.statLabel}>Total Courses</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {courses.reduce((sum, c) => sum + (c.students?.length || 0), 0)}
            </Text>
            <Text style={styles.statLabel}>Total Students</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: COLORS.green600 }]}>--%</Text>
            <Text style={styles.statLabel}>Avg Performance</Text>
          </View>
        </View>

        {/* View Mode Toggle */}
        <View style={styles.viewToggleContainer}>
          <TouchableOpacity 
            style={[styles.viewToggle, viewMode === 'grid' && styles.viewToggleActive]}
            onPress={() => setViewMode('grid')}
          >
            <Ionicons name="grid-outline" size={16} color={viewMode === 'grid' ? COLORS.white : COLORS.gray600} />
            <Text style={[styles.viewToggleText, viewMode === 'grid' && styles.viewToggleTextActive]}>Grid</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.viewToggle, viewMode === 'list' && styles.viewToggleActive]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons name="list-outline" size={16} color={viewMode === 'list' ? COLORS.white : COLORS.gray600} />
            <Text style={[styles.viewToggleText, viewMode === 'list' && styles.viewToggleTextActive]}>List</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.viewToggle, viewMode === 'compact' && styles.viewToggleActive]}
            onPress={() => setViewMode('compact')}
          >
            <Ionicons name="apps-outline" size={16} color={viewMode === 'compact' ? COLORS.white : COLORS.gray600} />
            <Text style={[styles.viewToggleText, viewMode === 'compact' && styles.viewToggleTextActive]}>Compact</Text>
          </TouchableOpacity>
        </View>

        {/* Course Cards */}
        <Text style={styles.sectionTitle}>My Courses</Text>
        {viewMode === 'grid' && renderGridCourses(filteredCourses)}
        {viewMode === 'list' && renderListCourses(filteredCourses)}
        {viewMode === 'compact' && renderCompactCourses(filteredCourses)}

        {filteredCourses.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={64} color={COLORS.gray400} />
            <Text style={styles.emptyText}>No courses found</Text>
          </View>
        )}
      </ScrollView>

      {/* Course Roster Modal */}
      {selectedCourse && (
        <Modal
          visible={showRosterModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowRosterModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedCourse.name}</Text>
                <TouchableOpacity onPress={() => setShowRosterModal(false)}>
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
                    <Text style={styles.infoLabel}>Enrolled Students:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.students?.length || 0}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Schedule:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.schedule}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Room:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.room}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Semester:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.semester}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Total Classes:</Text>
                    <Text style={styles.infoValue}>{selectedCourse.totalClasses || 0}</Text>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Performance Metrics</Text>
                  <View style={styles.metricsGrid}>
                    <View style={styles.metricCard}>
                      <Text style={[styles.metricCardValue, { color: getGradeColor(selectedCourse.avgGrade) }]}>
                        {selectedCourse.avgGrade || '--'}%
                      </Text>
                      <Text style={styles.metricCardLabel}>Average Grade</Text>
                    </View>
                    <View style={styles.metricCard}>
                      <Text style={[styles.metricCardValue, { color: getAttendanceColor(selectedCourse.avgAttendance) }]}>
                        {selectedCourse.avgAttendance || '--'}%
                      </Text>
                      <Text style={styles.metricCardLabel}>Attendance</Text>
                    </View>
                  </View>
                  <View style={[styles.metricsGrid, { marginTop: 12 }]}>  
                    <View style={styles.metricCard}>
                      <Text style={[styles.metricCardValue, { color: COLORS.red600 }]}>                        
                        {selectedCourse.atRiskCount || 0}
                      </Text>
                      <Text style={styles.metricCardLabel}>At-Risk Students</Text>
                    </View>
                    <View style={styles.metricCard}>
                      <Text style={[styles.metricCardValue, { color: COLORS.green600 }]}>                        
                        {selectedCourse.topPerformers || 0}
                      </Text>
                      <Text style={styles.metricCardLabel}>Top Performers</Text>
                    </View>
                  </View>
                </View>

                {/* Student Roster */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Student Roster ({selectedCourse.students?.length || 0} students)</Text>
                  {selectedCourse.students && selectedCourse.students.length > 0 ? (
                    selectedCourse.students.map((student) => (
                      <TouchableOpacity
                        key={student.id}
                        style={styles.rosterItem}
                        onPress={() => handleStudentPress(student)}>
                        <Image source={{ uri: student.photo }} style={styles.studentPhoto} />
                        <View style={styles.rosterInfo}>
                          <Text style={styles.rosterName}>{student.name}</Text>
                          <Text style={styles.rosterRoll}>{student.rollNo}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
                      </TouchableOpacity>
                    ))
                  ) : (
                    <Text style={styles.emptyRosterText}>No students enrolled</Text>
                  )}
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.secondaryButton, { flex: 1, marginRight: 8 }]}
                    onPress={() => {
                      setShowRosterModal(false);
                      router.push({
                        pathname: '/(teacher)/gradebook',
                        params: { courseId: selectedCourse.id, courseName: selectedCourse.name },
                      });
                    }}>
                    <Ionicons name="create-outline" size={20} color={COLORS.white} />
                    <Text style={styles.primaryButtonText}>Enter Grades</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.secondaryButton, { flex: 1, marginLeft: 8, backgroundColor: COLORS.purple600 }]}
                    onPress={() => {
                      setShowRosterModal(false);
                      exportCourseRoster(selectedCourse);
                    }}>
                    <Ionicons name="download-outline" size={20} color={COLORS.white} />
                    <Text style={styles.primaryButtonText}>Export</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.secondaryButton, { backgroundColor: COLORS.orange100, borderWidth: 1, borderColor: COLORS.accent }]}
                    onPress={handlePostAnnouncement}>
                    <Ionicons name="megaphone-outline" size={20} color={COLORS.accent} />
                    <Text style={[styles.secondaryButtonText, { color: COLORS.accent }]}>Post Announcement</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* Quick Actions Modal */}
      <Modal
        visible={showQuickActionsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowQuickActionsModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '50%' }]}>  
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Quick Actions</Text>
              <TouchableOpacity onPress={() => setShowQuickActionsModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <TouchableOpacity 
                style={styles.actionItem}
                onPress={() => {
                  setShowQuickActionsModal(false);
                  router.push({
                    pathname: '/(teacher)/assignments',
                  });
                }}>
                <View style={styles.actionIconContainer}>
                  <Ionicons name="document-text-outline" size={20} color={COLORS.blue600} />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>Manage Assignments</Text>
                  <Text style={styles.actionSubtitle}>Create and track assignments for this course</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionItem}
                onPress={() => {
                  setShowQuickActionsModal(false);
                  router.push({
                    pathname: '/(teacher)/attendance',
                  });
                }}>
                <View style={styles.actionIconContainer}>
                  <Ionicons name="checkbox-outline" size={20} color={COLORS.green600} />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>Attendance Tracker</Text>
                  <Text style={styles.actionSubtitle}>Mark and view attendance records</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionItem}
                onPress={() => {
                  setShowQuickActionsModal(false);
                  router.push({
                    pathname: '/(admin)/analytics',
                  });
                }}>
                <View style={styles.actionIconContainer}>
                  <Ionicons name="analytics-outline" size={20} color={COLORS.purple600} />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>Course Analytics</Text>
                  <Text style={styles.actionSubtitle}>View detailed performance insights</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionItem}
                onPress={() => {
                  setShowQuickActionsModal(false);
                  exportCourseRoster(selectedCourse);
                }}>
                <View style={styles.actionIconContainer}>
                  <Ionicons name="download-outline" size={20} color={COLORS.accent} />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>Export Roster</Text>
                  <Text style={styles.actionSubtitle}>Download student list as CSV</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionItem}
                onPress={() => {
                  setShowQuickActionsModal(false);
                  handlePostAnnouncement();
                }}>
                <View style={styles.actionIconContainer}>
                  <Ionicons name="megaphone-outline" size={20} color={COLORS.orange600} />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>Post Announcement</Text>
                  <Text style={styles.actionSubtitle}>Send message to all students</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Filter/Sort Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilterModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '70%' }]}>  
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter & Sort</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Sort By</Text>
                <View style={styles.filterOptions}>
                  <TouchableOpacity 
                    style={[styles.filterOption, sortBy === 'name' && styles.filterOptionActive]}
                    onPress={() => setSortBy('name')}
                  >
                    <Text style={[styles.filterOptionText, sortBy === 'name' && styles.filterOptionTextActive]}>Course Name</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.filterOption, sortBy === 'students' && styles.filterOptionActive]}
                    onPress={() => setSortBy('students')}
                  >
                    <Text style={[styles.filterOptionText, sortBy === 'students' && styles.filterOptionTextActive]}>Student Count</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.filterOption, sortBy === 'performance' && styles.filterOptionActive]}
                    onPress={() => setSortBy('performance')}
                  >
                    <Text style={[styles.filterOptionText, sortBy === 'performance' && styles.filterOptionTextActive]}>Performance</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Filter by Semester</Text>
                <View style={styles.filterOptions}>
                  <TouchableOpacity 
                    style={[styles.filterOption, filterSemester === 'all' && styles.filterOptionActive]}
                    onPress={() => setFilterSemester('all')}
                  >
                    <Text style={[styles.filterOptionText, filterSemester === 'all' && styles.filterOptionTextActive]}>All Semesters</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.filterOption, filterSemester === 'Semester VIII' && styles.filterOptionActive]}
                    onPress={() => setFilterSemester('Semester VIII')}
                  >
                    <Text style={[styles.filterOptionText, filterSemester === 'Semester VIII' && styles.filterOptionTextActive]}>Semester VIII</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Bulk Actions</Text>
                <TouchableOpacity 
                  style={styles.bulkAction}
                  onPress={() => handleBulkAction('Export All Rosters')}
                >
                  <Ionicons name="download-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.bulkActionText}>Export All Rosters</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.bulkAction}
                  onPress={() => handleBulkAction('Send Announcement')}
                >
                  <Ionicons name="megaphone-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.bulkActionText}>Send Announcement to All</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.bulkAction}
                  onPress={() => handleBulkAction('Generate Reports')}
                >
                  <Ionicons name="document-text-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.bulkActionText}>Generate Reports</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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
    paddingBottom: 32,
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
  viewToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 8,
  },
  viewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    gap: 6,
  },
  viewToggleActive: {
    backgroundColor: COLORS.primary,
  },
  viewToggleText: {
    fontSize: 14,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  viewToggleTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray100,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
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
  courseCard: {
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
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  courseCodeBadge: {
    backgroundColor: COLORS.blue100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  courseCodeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  studentCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  studentCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  courseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  courseSemester: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 12,
  },
  courseDetails: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  courseMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  courseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  footerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  footerBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.red600,
  },
  quickAction: {
    padding: 8,
  },
  listCourseCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  listCourseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  listCourseInfo: {
    flex: 1,
  },
  listCourseCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  listCourseName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginTop: 4,
  },
  listCourseSemester: {
    fontSize: 14,
    color: COLORS.gray600,
    marginTop: 4,
  },
  listCourseStats: {
    flexDirection: 'row',
    gap: 16,
  },
  listStat: {
    alignItems: 'center',
  },
  listStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  listStatLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 2,
  },
  listCourseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    paddingTop: 12,
    marginTop: 8,
  },
  listCourseSchedule: {
    fontSize: 13,
    color: COLORS.gray600,
    flex: 1,
  },
  listCourseRoom: {
    fontSize: 13,
    color: COLORS.gray600,
    flex: 1,
    marginLeft: 12,
  },
  listCourseDepartment: {
    fontSize: 13,
    color: COLORS.gray600,
    flex: 1,
    marginLeft: 12,
  },
  listBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  listBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red100,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 3,
  },
  listBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.red600,
  },
  compactCourseCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    width: '48%',
  },
  compactCourseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  compactCourseCodeBadge: {
    backgroundColor: COLORS.blue100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  compactCourseCode: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  compactCourseStats: {
    flexDirection: 'row',
    gap: 8,
  },
  compactStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compactStatValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray600,
  },
  compactCourseName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  compactCourseDepartment: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  compactBadges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  compactBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red100,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  compactBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.red600,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray400,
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
    maxHeight: '85%',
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
    marginBottom: 24,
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
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  metricCardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  metricCardLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    gap: 8,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 8,
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  rosterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    marginBottom: 8,
    gap: 12,
  },
  studentPhoto: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  rosterInfo: {
    flex: 1,
  },
  rosterName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  rosterRoll: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 2,
  },
  emptyRosterText: {
    fontSize: 14,
    color: COLORS.gray400,
    textAlign: 'center',
    paddingVertical: 20,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    marginBottom: 12,
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 13,
    color: COLORS.gray600,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  filterOptionActive: {
    backgroundColor: COLORS.primary,
  },
  filterOptionText: {
    fontSize: 14,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  filterOptionTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  bulkAction: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
  },
  bulkActionText: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.gray900,
  },
  buttonRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
});

export default CoursesPage;
