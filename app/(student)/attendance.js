import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useState } from 'react';
import {
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import COLORS from '../../constants/Colors';

// Mock Attendance Data - Semester VIII
const attendanceData = [
  {
    id: '1',
    course: 'Marketing Research & Marketing Management',
    code: 'BA19801',
    totalClasses: 40,
    attended: 35,
    absent: 5,
    late: 0,
    percentage: 87,
    threshold: 75,
    records: [
      { date: '2024-10-23', status: 'present' },
      { date: '2024-10-21', status: 'present' },
      { date: '2024-10-18', status: 'present' },
      { date: '2024-10-16', status: 'absent' },
      { date: '2024-10-14', status: 'present' },
    ],
  },
  {
    id: '2',
    course: 'Services Science & Service Operational Management',
    code: 'BA19802',
    totalClasses: 40,
    attended: 38,
    absent: 1,
    late: 1,
    percentage: 95,
    threshold: 75,
    records: [
      { date: '2024-10-22', status: 'present' },
      { date: '2024-10-20', status: 'present' },
      { date: '2024-10-17', status: 'late' },
      { date: '2024-10-15', status: 'present' },
      { date: '2024-10-13', status: 'present' },
    ],
  },
  {
    id: '3',
    course: 'IT Project Management',
    code: 'CB19841',
    totalClasses: 40,
    attended: 29,
    absent: 11,
    late: 0,
    percentage: 72,
    threshold: 75,
    records: [
      { date: '2024-10-23', status: 'absent' },
      { date: '2024-10-21', status: 'present' },
      { date: '2024-10-18', status: 'absent' },
      { date: '2024-10-16', status: 'present' },
      { date: '2024-10-14', status: 'absent' },
    ],
  },
  {
    id: '4',
    course: 'Project Evaluation II',
    code: 'CB19811',
    totalClasses: 40,
    attended: 36,
    absent: 3,
    late: 1,
    percentage: 90,
    threshold: 75,
    records: [
      { date: '2024-10-22', status: 'present' },
      { date: '2024-10-19', status: 'present' },
      { date: '2024-10-17', status: 'late' },
      { date: '2024-10-15', status: 'present' },
      { date: '2024-10-12', status: 'present' },
    ],
  },
];

const AttendanceScreen = () => {
  const [courses, setCourses] = useState(attendanceData);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  // Calculate overall attendance
  const overallAttendance = Math.round(
    courses.reduce((sum, c) => sum + c.percentage, 0) / courses.length
  );

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'present':
        return COLORS.success;
      case 'late':
        return COLORS.warning;
      case 'absent':
        return COLORS.danger;
      default:
        return COLORS.gray400;
    }
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return 'checkmark-circle';
      case 'late':
        return 'time';
      case 'absent':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  // Get attendance color based on percentage
  const getAttendanceColor = (percentage, threshold) => {
    if (percentage >= threshold + 10) return COLORS.success;
    if (percentage >= threshold) return COLORS.warning;
    return COLORS.danger;
  };

  // Handle course press
  const handleCoursePress = (course) => {
    setSelectedCourse(course);
    setShowDetails(true);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: 'Attendance' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Overall Attendance Card */}
        <View style={styles.overallCard}>
          <Text style={styles.overallLabel}>Overall Attendance</Text>
          <View style={styles.overallContent}>
            <View style={styles.percentageCircle}>
              <Text style={styles.percentageText}>{overallAttendance}%</Text>
            </View>
            <View style={styles.overallStats}>
              <View style={styles.statRow}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                <Text style={styles.statLabel}>
                  Present:{' '}
                  {courses.reduce((sum, c) => sum + c.attended, 0)}/
                  {courses.reduce((sum, c) => sum + c.totalClasses, 0)}
                </Text>
              </View>
              <View style={styles.statRow}>
                <Ionicons name="close-circle" size={20} color={COLORS.danger} />
                <Text style={styles.statLabel}>
                  Absent: {courses.reduce((sum, c) => sum + c.absent, 0)}
                </Text>
              </View>
              <View style={styles.statRow}>
                <Ionicons name="time" size={20} color={COLORS.warning} />
                <Text style={styles.statLabel}>
                  Late: {courses.reduce((sum, c) => sum + c.late, 0)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Course-wise Attendance */}
        <Text style={styles.sectionTitle}>Course-wise Attendance</Text>
        {courses.map((course) => {
          const belowThreshold = course.percentage < course.threshold;
          return (
            <TouchableOpacity
              key={course.id}
              style={[
                styles.courseCard,
                belowThreshold && { borderColor: COLORS.danger, borderWidth: 2 },
              ]}
              onPress={() => handleCoursePress(course)}>
              {belowThreshold && (
                <View style={styles.warningBadge}>
                  <Ionicons name="warning" size={14} color={COLORS.white} />
                  <Text style={styles.warningText}>Below Threshold</Text>
                </View>
              )}
              <View style={styles.courseHeader}>
                <View style={styles.courseInfo}>
                  <Text style={styles.courseName}>{course.course}</Text>
                  <Text style={styles.courseCode}>{course.code}</Text>
                </View>
                <View
                  style={[
                    styles.percentageBadge,
                    {
                      backgroundColor: getAttendanceColor(course.percentage, course.threshold),
                    },
                  ]}>
                  <Text style={styles.percentageBadgeText}>{course.percentage}%</Text>
                </View>
              </View>

              <View style={styles.courseStats}>
                <View style={styles.courseStatItem}>
                  <Text style={styles.courseStatLabel}>Present</Text>
                  <Text style={styles.courseStatValue}>{course.attended}</Text>
                </View>
                <View style={styles.courseStatItem}>
                  <Text style={styles.courseStatLabel}>Absent</Text>
                  <Text style={styles.courseStatValue}>{course.absent}</Text>
                </View>
                <View style={styles.courseStatItem}>
                  <Text style={styles.courseStatLabel}>Late</Text>
                  <Text style={styles.courseStatValue}>{course.late}</Text>
                </View>
                <View style={styles.courseStatItem}>
                  <Text style={styles.courseStatLabel}>Total</Text>
                  <Text style={styles.courseStatValue}>{course.totalClasses}</Text>
                </View>
              </View>

              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${course.percentage}%`,
                      backgroundColor: getAttendanceColor(course.percentage, course.threshold),
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Course Details Modal */}
      <Modal
        visible={showDetails}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetails(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedCourse && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedCourse.course}</Text>
                  <TouchableOpacity onPress={() => setShowDetails(false)}>
                    <Ionicons name="close" size={28} color={COLORS.gray600} />
                  </TouchableOpacity>
                </View>

                <ScrollView>
                  <View style={styles.detailStats}>
                    <View style={styles.detailStatCard}>
                      <Text style={styles.detailStatValue}>{selectedCourse.percentage}%</Text>
                      <Text style={styles.detailStatLabel}>Attendance</Text>
                    </View>
                    <View style={styles.detailStatCard}>
                      <Text style={styles.detailStatValue}>{selectedCourse.attended}</Text>
                      <Text style={styles.detailStatLabel}>Present</Text>
                    </View>
                    <View style={styles.detailStatCard}>
                      <Text style={styles.detailStatValue}>{selectedCourse.absent}</Text>
                      <Text style={styles.detailStatLabel}>Absent</Text>
                    </View>
                  </View>

                  <Text style={styles.recordsTitle}>Recent Records</Text>
                  {selectedCourse.records.map((record, index) => (
                    <View key={index} style={styles.recordItem}>
                      <View style={styles.recordLeft}>
                        <Ionicons
                          name={getStatusIcon(record.status)}
                          size={24}
                          color={getStatusColor(record.status)}
                        />
                        <Text style={styles.recordDate}>{record.date}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(record.status) },
                        ]}>
                        <Text style={styles.statusBadgeText}>
                          {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </Text>
                      </View>
                    </View>
                  ))}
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
  overallCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  overallLabel: {
    fontSize: 16,
    color: COLORS.gray600,
    marginBottom: 16,
  },
  overallContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  percentageCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentageText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  overallStats: {
    flex: 1,
    gap: 8,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.gray700,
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
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    position: 'relative',
  },
  warningBadge: {
    position: 'absolute',
    top: -1,
    right: -1,
    backgroundColor: COLORS.danger,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    gap: 4,
  },
  warningText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
  },
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  courseCode: {
    fontSize: 14,
    color: COLORS.gray500,
  },
  percentageBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  percentageBadgeText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  courseStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  courseStatItem: {
    alignItems: 'center',
  },
  courseStatLabel: {
    fontSize: 12,
    color: COLORS.gray500,
    marginBottom: 4,
  },
  courseStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.gray200,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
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
    flex: 1,
  },
  detailStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  detailStatCard: {
    flex: 1,
    backgroundColor: COLORS.gray50,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  detailStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  detailStatLabel: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  recordsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
  },
  recordItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  recordLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recordDate: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
});

export default AttendanceScreen;
