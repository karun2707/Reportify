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
    View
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
  pink100: '#fce7f3',
  pink600: '#db2777',
  teal100: '#ccfbf1',
  teal600: '#0d9488',
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_SLOTS = [
  '8:00 AM - 9:00 AM',
  '9:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '12:00 PM - 1:00 PM',
  '1:00 PM - 2:00 PM',
  '2:00 PM - 3:00 PM',
  '3:00 PM - 4:00 PM',
  '4:00 PM - 5:00 PM',
];

const SchedulePage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserCourses } = useData();

  const [courses, setCourses] = useState([]);
  const [schedule, setSchedule] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [viewMode, setViewMode] = useState('week'); // 'week' or 'list'

  useEffect(() => {
    const fetchCourses = async () => {
      if (auth.userId) {
        try {
          const teacherCourses = await getUserCourses(auth.userId);
          setCourses(teacherCourses);
          generateScheduleFromCourses(teacherCourses);
        } catch (error) {
          console.error('Error fetching courses:', error);
        }
      }
    };
    fetchCourses();
  }, [auth.userId]);

  const generateScheduleFromCourses = (teacherCourses) => {
    // Generate sample schedule from courses
    const sampleSchedule = {
      'Monday-9:00 AM - 10:00 AM': {
        course: 'BA19801',
        courseName: 'Marketing Research & Marketing Management',
        room: 'Room 201',
        color: COLORS.blue100,
        textColor: COLORS.blue600,
      },
      'Monday-11:00 AM - 12:30 PM': {
        course: 'CB19841',
        courseName: 'IT Project Management',
        room: 'Room 101',
        color: COLORS.green100,
        textColor: COLORS.green600,
      },
      'Wednesday-9:00 AM - 10:00 AM': {
        course: 'BA19801',
        courseName: 'Marketing Research & Marketing Management',
        room: 'Room 201',
        color: COLORS.blue100,
        textColor: COLORS.blue600,
      },
      'Wednesday-11:00 AM - 12:30 PM': {
        course: 'CB19841',
        courseName: 'IT Project Management',
        room: 'Room 101',
        color: COLORS.green100,
        textColor: COLORS.green600,
      },
      'Friday-11:00 AM - 12:30 PM': {
        course: 'CB19841',
        courseName: 'IT Project Management',
        room: 'Room 101',
        color: COLORS.green100,
        textColor: COLORS.green600,
      },
      'Tuesday-2:00 PM - 3:30 PM': {
        course: 'BA19802',
        courseName: 'Services Science & Service Operational Management',
        room: 'Room 305',
        color: COLORS.green100,
        textColor: COLORS.green600,
      },
      'Thursday-2:00 PM - 3:30 PM': {
        course: 'BA19802',
        courseName: 'Services Science & Service Operational Management',
        room: 'Room 305',
        color: COLORS.green100,
        textColor: COLORS.green600,
      },
      'Monday-2:00 PM - 3:00 PM': {
        course: 'Office Hours',
        courseName: 'Student Consultation',
        room: 'Office 205',
        color: COLORS.purple100,
        textColor: COLORS.purple600,
      },
      'Thursday-2:00 PM - 3:00 PM': {
        course: 'Office Hours',
        courseName: 'Student Consultation',
        room: 'Office 205',
        color: COLORS.purple100,
        textColor: COLORS.purple600,
      },
    };
    setSchedule(sampleSchedule);
  };

  const handleSlotPress = (day, time) => {
    const key = `${day}-${time}`;
    const existingClass = schedule[key];

    if (existingClass) {
      Alert.alert(
        existingClass.course,
        `${existingClass.courseName}\\nTime: ${time}\\nRoom: ${existingClass.room}`,
        [
          { text: 'Close', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => {
              const newSchedule = { ...schedule };
              delete newSchedule[key];
              setSchedule(newSchedule);
              Alert.alert('Removed', 'Class removed from schedule');
            },
          },
        ]
      );
    } else {
      setSelectedSlot({ day, time, key });
      setShowAddModal(true);
    }
  };

  const addClassToSchedule = (courseCode) => {
    if (!selectedSlot || !courseCode) return;

    const course = courses.find(c => c.code === courseCode);
    if (!course) return;

    const colors = [
      { bg: COLORS.blue100, text: COLORS.blue600 },
      { bg: COLORS.green100, text: COLORS.green600 },
      { bg: COLORS.orange100, text: COLORS.accent },
      { bg: COLORS.purple100, text: COLORS.purple600 },
      { bg: COLORS.pink100, text: COLORS.pink600 },
      { bg: COLORS.teal100, text: COLORS.teal600 },
    ];
    const colorScheme = colors[Math.floor(Math.random() * colors.length)];

    setSchedule({
      ...schedule,
      [selectedSlot.key]: {
        course: course.code,
        courseName: course.name,
        room: course.room,
        color: colorScheme.bg,
        textColor: colorScheme.text,
      },
    });

    Alert.alert(
      'Success',
      `${course.code} added to ${selectedSlot.day} at ${selectedSlot.time}`
    );
    setShowAddModal(false);
    setSelectedSlot(null);
  };

  const getWeeklyStats = () => {
    const totalClasses = Object.keys(schedule).length;
    const uniqueCourses = new Set(Object.values(schedule).map(s => s.course)).size;
    const busyDays = new Set(Object.keys(schedule).map(key => key.split('-')[0])).size;
    
    return { totalClasses, uniqueCourses, busyDays };
  };

  const stats = getWeeklyStats();

  const renderWeekView = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.timetableContainer}>
        {/* Header Row */}
        <View style={styles.timetableHeader}>
          <View style={styles.timeColumnHeader}>
            <Text style={styles.headerText}>Time</Text>
          </View>
          {DAYS.map((day) => (
            <View key={day} style={styles.dayColumn}>
              <Text style={styles.dayHeaderText}>{day.slice(0, 3)}</Text>
            </View>
          ))}
        </View>

        {/* Time Slots */}
        {TIME_SLOTS.map((time) => (
          <View key={time} style={styles.timeRow}>
            <View style={styles.timeCell}>
              <Text style={styles.timeText}>{time}</Text>
            </View>
            {DAYS.map((day) => {
              const key = `${day}-${time}`;
              const classData = schedule[key];
              
              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.scheduleCell,
                    classData && { backgroundColor: classData.color },
                  ]}
                  onPress={() => handleSlotPress(day, time)}>
                  {classData ? (
                    <View style={styles.classInfo}>
                      <Text style={[styles.courseCode, { color: classData.textColor }]}>
                        {classData.course}
                      </Text>
                      <Text style={styles.courseName} numberOfLines={1}>
                        {classData.courseName}
                      </Text>
                      <Text style={styles.roomText}>{classData.room}</Text>
                    </View>
                  ) : (
                    <View style={styles.emptySlot}>
                      <Ionicons name="add-circle-outline" size={20} color={COLORS.gray300} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderListView = () => {
    const groupedSchedule = {};
    Object.entries(schedule).forEach(([key, value]) => {
      const day = key.split('-')[0];
      if (!groupedSchedule[day]) {
        groupedSchedule[day] = [];
      }
      groupedSchedule[day].push({ time: key.split('-')[1], ...value });
    });

    return (
      <ScrollView>
        {DAYS.map((day) => {
          const dayClasses = groupedSchedule[day] || [];
          if (dayClasses.length === 0) return null;

          return (
            <View key={day} style={styles.daySection}>
              <View style={styles.daySectionHeader}>
                <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
                <Text style={styles.daySectionTitle}>{day}</Text>
                <Text style={styles.classCount}>{dayClasses.length} classes</Text>
              </View>
              {dayClasses
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((classData, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.classCard, { borderLeftColor: classData.textColor }]}
                    onPress={() => handleSlotPress(day, classData.time)}>
                    <View style={styles.classCardHeader}>
                      <View
                        style={[styles.courseBadge, { backgroundColor: classData.color }]}>
                        <Text style={[styles.courseBadgeText, { color: classData.textColor }]}>
                          {classData.course}
                        </Text>
                      </View>
                      <View style={styles.timeInfo}>
                        <Ionicons name="time-outline" size={16} color={COLORS.gray600} />
                        <Text style={styles.timeLabel}>{classData.time}</Text>
                      </View>
                    </View>
                    <Text style={styles.classCardTitle}>{classData.courseName}</Text>
                    <View style={styles.classCardFooter}>
                      <Ionicons name="location-outline" size={16} color={COLORS.gray600} />
                      <Text style={styles.roomLabel}>{classData.room}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
            </View>
          );
        })}
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Class Schedule',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.totalClasses}</Text>
          <Text style={styles.statLabel}>Total Classes</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: COLORS.blue600 }]}>
            {stats.uniqueCourses}
          </Text>
          <Text style={styles.statLabel}>Courses</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: COLORS.green600 }]}>
            {stats.busyDays}
          </Text>
          <Text style={styles.statLabel}>Active Days</Text>
        </View>
      </View>

      {/* View Toggle */}
      <View style={styles.viewToggle}>
        <TouchableOpacity
          style={[styles.toggleButton, viewMode === 'week' && styles.toggleButtonActive]}
          onPress={() => setViewMode('week')}>
          <Ionicons
            name="grid-outline"
            size={20}
            color={viewMode === 'week' ? COLORS.white : COLORS.gray600}
          />
          <Text style={[styles.toggleText, viewMode === 'week' && styles.toggleTextActive]}>
            Week View
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
          onPress={() => setViewMode('list')}>
          <Ionicons
            name="list-outline"
            size={20}
            color={viewMode === 'list' ? COLORS.white : COLORS.gray600}
          />
          <Text style={[styles.toggleText, viewMode === 'list' && styles.toggleTextActive]}>
            List View
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {viewMode === 'week' ? renderWeekView() : renderListView()}
      </View>

      {/* Add Class Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Class</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            {selectedSlot && (
              <View style={styles.slotInfo}>
                <Text style={styles.slotLabel}>Selected Slot:</Text>
                <Text style={styles.slotValue}>
                  {selectedSlot.day} • {selectedSlot.time}
                </Text>
              </View>
            )}

            <Text style={styles.sectionLabel}>Select Course:</Text>
            <ScrollView style={styles.courseList}>
              {courses.map((course) => (
                <TouchableOpacity
                  key={course.id}
                  style={styles.courseItem}
                  onPress={() => addClassToSchedule(course.code)}>
                  <View style={styles.courseItemInfo}>
                    <Text style={styles.courseItemCode}>{course.code}</Text>
                    <Text style={styles.courseItemName}>{course.name}</Text>
                    <Text style={styles.courseItemRoom}>Room: {course.room}</Text>
                  </View>
                  <Ionicons name="add-circle" size={24} color={COLORS.primary} />
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={[styles.courseItem, { backgroundColor: COLORS.purple100 }]}
                onPress={() => addClassToSchedule('Office Hours')}>
                <View style={styles.courseItemInfo}>
                  <Text style={styles.courseItemCode}>Office Hours</Text>
                  <Text style={styles.courseItemName}>Student Consultation</Text>
                </View>
                <Ionicons name="add-circle" size={24} color={COLORS.purple600} />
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
  content: { flex: 1 },
  timetableContainer: { padding: 16 },
  timetableHeader: { flexDirection: 'row', marginBottom: 8 },
  timeColumnHeader: {
    width: 120,
    padding: 10,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    marginRight: 4,
    justifyContent: 'center',
  },
  headerText: { fontSize: 14, fontWeight: '600', color: COLORS.white, textAlign: 'center' },
  dayColumn: {
    width: 130,
    padding: 10,
    backgroundColor: COLORS.blue100,
    borderRadius: 8,
    marginRight: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayHeaderText: { fontSize: 14, fontWeight: '600', color: COLORS.blue600 },
  timeRow: { flexDirection: 'row', marginBottom: 4 },
  timeCell: {
    width: 120,
    padding: 10,
    backgroundColor: COLORS.gray100,
    borderRadius: 8,
    marginRight: 4,
    justifyContent: 'center',
  },
  timeText: { fontSize: 11, color: COLORS.gray600, fontWeight: '500' },
  scheduleCell: {
    width: 130,
    height: 80,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    marginRight: 4,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    justifyContent: 'center',
  },
  classInfo: { alignItems: 'center' },
  courseCode: { fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  courseName: { fontSize: 10, color: COLORS.gray700, textAlign: 'center', marginBottom: 2 },
  roomText: { fontSize: 9, color: COLORS.gray600 },
  emptySlot: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  daySection: { marginBottom: 24, paddingHorizontal: 16 },
  daySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  daySectionTitle: { fontSize: 18, fontWeight: '600', color: COLORS.gray900, flex: 1 },
  classCount: { fontSize: 12, color: COLORS.gray600, backgroundColor: COLORS.gray100, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  classCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  classCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  courseBadgeText: { fontSize: 14, fontWeight: '600' },
  timeInfo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeLabel: { fontSize: 14, color: COLORS.gray600 },
  classCardTitle: { fontSize: 16, fontWeight: '600', color: COLORS.gray900, marginBottom: 8 },
  classCardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  roomLabel: { fontSize: 14, color: COLORS.gray600 },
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
    maxHeight: '70%',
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
  slotInfo: {
    backgroundColor: COLORS.blue100,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  slotLabel: { fontSize: 12, color: COLORS.gray600, marginBottom: 4 },
  slotValue: { fontSize: 16, fontWeight: '600', color: COLORS.primary },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  courseList: { maxHeight: 300 },
  courseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  courseItemInfo: { flex: 1 },
  courseItemCode: { fontSize: 16, fontWeight: '600', color: COLORS.gray900, marginBottom: 4 },
  courseItemName: { fontSize: 14, color: COLORS.gray600, marginBottom: 2 },
  courseItemRoom: { fontSize: 12, color: COLORS.gray500 },
});

export default SchedulePage;
