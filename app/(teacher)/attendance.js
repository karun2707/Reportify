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
};

const AttendancePage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserCourses, getCourseStudents } = useData();

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState({});
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    const fetchTeacherCourses = async () => {
      if (auth.userId) {
        try {
          const teacherCourses = await getUserCourses(auth.userId);
          setCourses(teacherCourses);
          if (teacherCourses.length > 0) {
            setSelectedCourse(teacherCourses[0]);
          }
        } catch (error) {
          console.error('Error fetching teacher courses:', error);
        }
      }
    };
    fetchTeacherCourses();
  }, [auth.userId]);

  useEffect(() => {
    const fetchCourseStudents = async () => {
      if (selectedCourse) {
        try {
          const courseStudents = await getCourseStudents(selectedCourse.id);
          setStudents(courseStudents);
          loadAttendanceData(selectedCourse.id);
        } catch (error) {
          console.error('Error fetching course students:', error);
        }
      }
    };
    fetchCourseStudents();
  }, [selectedCourse]);

  const loadAttendanceData = (courseId) => {
    // Sample attendance data - in production, fetch from backend
    const sampleData = {
      '2024-11-01': {
        s1: 'present',
        s2: 'present',
        s3: 'absent',
        s4: 'present',
      },
      '2024-11-04': {
        s1: 'present',
        s2: 'late',
        s3: 'present',
        s4: 'absent',
      },
      '2024-11-06': {
        s1: 'present',
        s2: 'present',
        s3: 'present',
        s4: 'present',
      },
    };
    setAttendanceData(sampleData);
  };

  const handleMarkAttendance = () => {
    setShowMarkModal(true);
  };

  const toggleAttendance = (studentId) => {
    const dateKey = selectedDate.toISOString().split('T')[0];
    const currentStatus = attendanceData[dateKey]?.[studentId] || 'absent';
    
    let newStatus = 'present';
    if (currentStatus === 'present') newStatus = 'late';
    else if (currentStatus === 'late') newStatus = 'absent';

    setAttendanceData({
      ...attendanceData,
      [dateKey]: {
        ...attendanceData[dateKey],
        [studentId]: newStatus,
      },
    });
  };

  const saveAttendance = () => {
    const dateKey = selectedDate.toISOString().split('T')[0];
    const present = Object.values(attendanceData[dateKey] || {}).filter(s => s === 'present').length;
    const late = Object.values(attendanceData[dateKey] || {}).filter(s => s === 'late').length;
    const absent = Object.values(attendanceData[dateKey] || {}).filter(s => s === 'absent').length;

    Alert.alert(
      'Attendance Saved',
      `Date: ${dateKey}

Present: ${present}
Late: ${late}
Absent: ${absent}

Attendance has been saved successfully!`
    );
    setShowMarkModal(false);
  };

  const markAllPresent = () => {
    const dateKey = selectedDate.toISOString().split('T')[0];
    const newData = {};
    students.forEach(student => {
      newData[student.id] = 'present';
    });
    setAttendanceData({
      ...attendanceData,
      [dateKey]: newData,
    });
  };

  const calculateStudentAttendance = (studentId) => {
    let present = 0;
    let total = 0;
    Object.keys(attendanceData).forEach(date => {
      if (attendanceData[date][studentId]) {
        total++;
        if (attendanceData[date][studentId] === 'present' || attendanceData[date][studentId] === 'late') {
          present++;
        }
      }
    });
    return total === 0 ? 0 : Math.round((present / total) * 100);
  };

  const getAttendanceStatus = (studentId, date) => {
    const dateKey = date.toISOString().split('T')[0];
    return attendanceData[dateKey]?.[studentId] || 'absent';
  };

  const getDatesArray = () => {
    const dates = [];
    const today = new Date();
    for (let i = 30; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dates.push(date);
    }
    return dates;
  };

  const renderCalendarView = () => {
    const dates = getDatesArray();
    return (
      <View style={styles.calendarView}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            {/* Header Row */}
            <View style={styles.calendarHeader}>
              <View style={styles.studentNameHeader}>
                <Text style={styles.headerText}>Student</Text>
              </View>
              {dates.map((date, index) => (
                <View key={index} style={styles.dateHeader}>
                  <Text style={styles.dateHeaderDay}>{date.getDate()}</Text>
                  <Text style={styles.dateHeaderMonth}>
                    {date.toLocaleDateString('en-US', { month: 'short' })}
                  </Text>
                </View>
              ))}
            </View>

            {/* Student Rows */}
            {students.map(student => (
              <View key={student.id} style={styles.calendarRow}>
                <View style={styles.studentNameCell}>
                  <Text style={styles.studentName}>{student.name}</Text>
                  <Text style={styles.studentRoll}>{student.rollNo}</Text>
                </View>
                {dates.map((date, index) => {
                  const status = getAttendanceStatus(student.id, date);
                  return (
                    <View key={index} style={styles.dateCell}>
                      <View
                        style={[
                          styles.attendanceIndicator,
                          status === 'present' && styles.presentIndicator,
                          status === 'late' && styles.lateIndicator,
                          status === 'absent' && styles.absentIndicator,
                        ]}
                      />
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderStudentList = () => (
    <View style={styles.studentList}>
      {students.map(student => {
        const percentage = calculateStudentAttendance(student.id);
        return (
          <View key={student.id} style={styles.studentCard}>
            <View style={styles.studentInfo}>
              <Text style={styles.studentNameText}>{student.name}</Text>
              <Text style={styles.studentRollText}>{student.rollNo}</Text>
            </View>
            <View style={styles.attendanceStats}>
              <View style={styles.percentageCircle}>
                <Text
                  style={[
                    styles.percentageText,
                    { color: percentage >= 75 ? COLORS.green600 : COLORS.red600 },
                  ]}>
                  {percentage}%
                </Text>
              </View>
              {percentage < 75 && (
                <View style={styles.warningBadge}>
                  <Ionicons name="alert-circle" size={16} color={COLORS.red600} />
                  <Text style={styles.warningText}>Low</Text>
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Attendance Tracker',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      {/* Course Selector */}
      <View style={styles.courseSelector}>
        <Text style={styles.selectorLabel}>Select Course:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.courseTabs}>
          {courses.map((course) => (
            <TouchableOpacity
              key={course.id}
              style={[
                styles.courseTab,
                selectedCourse?.id === course.id && styles.courseTabActive,
              ]}
              onPress={() => setSelectedCourse(course)}>
              <Text
                style={[
                  styles.courseTabText,
                  selectedCourse?.id === course.id && styles.courseTabTextActive,
                ]}>
                {course.code}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{students.length}</Text>
          <Text style={styles.statLabel}>Students</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: COLORS.green600 }]}>
            {students.filter(s => calculateStudentAttendance(s.id) >= 75).length}
          </Text>
          <Text style={styles.statLabel}>Above 75%</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: COLORS.red600 }]}>
            {students.filter(s => calculateStudentAttendance(s.id) < 75).length}
          </Text>
          <Text style={styles.statLabel}>Below 75%</Text>
        </View>
      </View>

      {/* View Toggle */}
      <View style={styles.viewToggle}>
        <TouchableOpacity
          style={[styles.toggleButton, !showCalendar && styles.toggleButtonActive]}
          onPress={() => setShowCalendar(false)}>
          <Ionicons
            name="list-outline"
            size={20}
            color={!showCalendar ? COLORS.white : COLORS.gray600}
          />
          <Text style={[styles.toggleText, !showCalendar && styles.toggleTextActive]}>
            List View
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, showCalendar && styles.toggleButtonActive]}
          onPress={() => setShowCalendar(true)}>
          <Ionicons
            name="calendar-outline"
            size={20}
            color={showCalendar ? COLORS.white : COLORS.gray600}
          />
          <Text style={[styles.toggleText, showCalendar && styles.toggleTextActive]}>
            Calendar View
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {showCalendar ? renderCalendarView() : renderStudentList()}
      </ScrollView>

      {/* Quick Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => Alert.alert('Export', 'Export attendance to CSV')}>
          <Ionicons name="download-outline" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Export</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryActionButton} onPress={handleMarkAttendance}>
          <Ionicons name="checkmark-done" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Mark Attendance</Text>
        </TouchableOpacity>
      </View>

      {/* Mark Attendance Modal */}
      <Modal
        visible={showMarkModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowMarkModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Mark Attendance</Text>
              <TouchableOpacity onPress={() => setShowMarkModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <View style={styles.dateSelector}>
              <Text style={styles.dateLabel}>Date:</Text>
              <Text style={styles.dateValue}>
                {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </View>

            <TouchableOpacity style={styles.markAllButton} onPress={markAllPresent}>
              <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.green600} />
              <Text style={styles.markAllText}>Mark All Present</Text>
            </TouchableOpacity>

            <ScrollView style={styles.studentScrollView}>
              {students.map(student => {
                const dateKey = selectedDate.toISOString().split('T')[0];
                const status = attendanceData[dateKey]?.[student.id] || 'absent';
                return (
                  <TouchableOpacity
                    key={student.id}
                    style={styles.attendanceRow}
                    onPress={() => toggleAttendance(student.id)}>
                    <View style={styles.studentInfoModal}>
                      <Text style={styles.studentNameModal}>{student.name}</Text>
                      <Text style={styles.studentRollModal}>{student.rollNo}</Text>
                    </View>
                    <View style={styles.statusButtons}>
                      <View
                        style={[
                          styles.statusBadge,
                          status === 'present' && { backgroundColor: COLORS.green100 },
                          status === 'late' && { backgroundColor: COLORS.orange100 },
                          status === 'absent' && { backgroundColor: COLORS.red100 },
                        ]}>
                        <Ionicons
                          name={
                            status === 'present'
                              ? 'checkmark-circle'
                              : status === 'late'
                              ? 'time'
                              : 'close-circle'
                          }
                          size={20}
                          color={
                            status === 'present'
                              ? COLORS.green600
                              : status === 'late'
                              ? COLORS.accent
                              : COLORS.red600
                          }
                        />
                        <Text
                          style={[
                            styles.statusText,
                            status === 'present' && { color: COLORS.green600 },
                            status === 'late' && { color: COLORS.accent },
                            status === 'absent' && { color: COLORS.red600 },
                          ]}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity style={styles.saveButton} onPress={saveAttendance}>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.white} />
              <Text style={styles.saveButtonText}>Save Attendance</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.gray50 },
  courseSelector: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  selectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  courseTabs: { flexDirection: 'row' },
  courseTab: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  courseTabActive: { backgroundColor: COLORS.primary },
  courseTabText: { fontSize: 14, fontWeight: '600', color: COLORS.gray600 },
  courseTabTextActive: { color: COLORS.white },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.gray600, marginTop: 4 },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    gap: 12,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    gap: 6,
  },
  toggleButtonActive: { backgroundColor: COLORS.primary },
  toggleText: { fontSize: 14, fontWeight: '600', color: COLORS.gray600 },
  toggleTextActive: { color: COLORS.white },
  scrollContent: { padding: 16, paddingBottom: 100 },
  studentList: {},
  studentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  studentInfo: { flex: 1 },
  studentNameText: { fontSize: 16, fontWeight: '600', color: COLORS.gray900 },
  studentRollText: { fontSize: 14, color: COLORS.gray600, marginTop: 4 },
  attendanceStats: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  percentageCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.green600,
  },
  percentageText: { fontSize: 16, fontWeight: 'bold' },
  warningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.red100,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  warningText: { fontSize: 12, fontWeight: '600', color: COLORS.red600 },
  calendarView: { marginTop: 8 },
  calendarHeader: { flexDirection: 'row', marginBottom: 8 },
  studentNameHeader: {
    width: 150,
    backgroundColor: COLORS.primary,
    padding: 10,
    borderRadius: 8,
    marginRight: 4,
  },
  headerText: { fontSize: 14, fontWeight: '600', color: COLORS.white },
  dateHeader: {
    width: 50,
    backgroundColor: COLORS.blue100,
    padding: 6,
    borderRadius: 6,
    marginRight: 4,
    alignItems: 'center',
  },
  dateHeaderDay: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary },
  dateHeaderMonth: { fontSize: 10, color: COLORS.gray600 },
  calendarRow: { flexDirection: 'row', marginBottom: 4 },
  studentNameCell: {
    width: 150,
    backgroundColor: COLORS.white,
    padding: 10,
    borderRadius: 8,
    marginRight: 4,
    justifyContent: 'center',
  },
  studentName: { fontSize: 14, fontWeight: '600', color: COLORS.gray900 },
  studentRoll: { fontSize: 12, color: COLORS.gray600 },
  dateCell: {
    width: 50,
    backgroundColor: COLORS.white,
    padding: 10,
    borderRadius: 6,
    marginRight: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attendanceIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  presentIndicator: { backgroundColor: COLORS.green600 },
  lateIndicator: { backgroundColor: COLORS.accent },
  absentIndicator: { backgroundColor: COLORS.red600 },
  actionButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.gray600,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryActionButton: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: { color: COLORS.white, fontSize: 16, fontWeight: '600' },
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
  modalTitle: { fontSize: 20, fontWeight: '600', color: COLORS.gray900 },
  dateSelector: {
    backgroundColor: COLORS.blue100,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  dateLabel: { fontSize: 12, color: COLORS.gray600, marginBottom: 4 },
  dateValue: { fontSize: 16, fontWeight: '600', color: COLORS.primary },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.green100,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  markAllText: { fontSize: 16, fontWeight: '600', color: COLORS.green600 },
  studentScrollView: { maxHeight: 300 },
  attendanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    marginBottom: 8,
  },
  studentInfoModal: { flex: 1 },
  studentNameModal: { fontSize: 16, fontWeight: '600', color: COLORS.gray900 },
  studentRollModal: { fontSize: 14, color: COLORS.gray600, marginTop: 2 },
  statusButtons: { flexDirection: 'row', gap: 8 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  statusText: { fontSize: 14, fontWeight: '600' },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  saveButtonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
});

export default AttendancePage;
