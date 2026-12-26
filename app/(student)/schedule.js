import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const COLORS = {
  primary: '#2563eb',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray500: '#64748b',
  gray600: '#475569',
  gray900: '#0f172a',
  white: '#ffffff',
  purple: '#8b5cf6',
  pink: '#ec4899',
  orange: '#f97316',
  teal: '#14b8a6',
};

const courseColors = {
  BA19801: COLORS.primary,
  BA19802: COLORS.success,
  CB19841: COLORS.warning,
  PE19801: COLORS.purple,
  PE19802: COLORS.pink,
  CB19811: COLORS.teal,
};

// Mock Schedule Data - Semester VIII
const scheduleData = {
  Monday: [
    { id: '1', course: 'Marketing Research & Marketing Management', code: 'BA19801', time: '10:00 AM - 11:00 AM', room: 'Room 201', instructor: 'Prof. Robert' },
    { id: '2', course: 'IT Project Management', code: 'CB19841', time: '11:00 AM - 12:30 PM', room: 'Room 101', instructor: 'Prof. Jane' },
    { id: '3', course: 'Elective VI', code: 'PE19802', time: '2:00 PM - 3:30 PM', room: 'Room 102', instructor: 'Prof. Jane' },
  ],
  Tuesday: [
    { id: '4', course: 'Services Science & Service Operational Management', code: 'BA19802', time: '2:00 PM - 3:30 PM', room: 'Room 305', instructor: 'Prof. Robert' },
    { id: '5', course: 'Elective V', code: 'PE19801', time: '9:00 AM - 10:30 AM', room: 'Room 102', instructor: 'Prof. Jane' },
  ],
  Wednesday: [
    { id: '6', course: 'Marketing Research & Marketing Management', code: 'BA19801', time: '10:00 AM - 11:00 AM', room: 'Room 201', instructor: 'Prof. Robert' },
    { id: '7', course: 'IT Project Management', code: 'CB19841', time: '11:00 AM - 12:30 PM', room: 'Room 101', instructor: 'Prof. Jane' },
  ],
  Thursday: [
    { id: '8', course: 'Services Science & Service Operational Management', code: 'BA19802', time: '2:00 PM - 3:30 PM', room: 'Room 305', instructor: 'Prof. Robert' },
    { id: '9', course: 'Project Evaluation II (Lab)', code: 'CB19811', time: '2:00 PM - 4:00 PM', room: 'Lab 205', instructor: 'Prof. Jane' },
  ],
  Friday: [
    { id: '10', course: 'IT Project Management', code: 'CB19841', time: '11:00 AM - 12:30 PM', room: 'Room 101', instructor: 'Prof. Jane' },
    { id: '11', course: 'Project Evaluation II (Lab)', code: 'CB19811', time: '2:00 PM - 4:00 PM', room: 'Lab 205', instructor: 'Prof. Jane' },
  ],
};

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const ScheduleScreen = () => {
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [viewMode, setViewMode] = useState('daily'); // 'daily' or 'weekly'

  const todayClasses = scheduleData[selectedDay] || [];

  const handleClassPress = (classItem) => {
    Alert.alert(
      classItem.course,
      `Time: ${classItem.time}
Room: ${classItem.room}
Instructor: ${classItem.instructor}

Would you like to set a reminder?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Set Reminder', onPress: () => Alert.alert('Reminder Set', 'You will be notified 15 minutes before class.') },
      ]
    );
  };

  const handleExportSchedule = () => {
    Alert.alert(
      'Export Schedule',
      'Choose export format',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Google Calendar', onPress: () => Alert.alert('Export', 'Schedule exported to Google Calendar') },
        { text: 'PDF', onPress: () => Alert.alert('Export', 'Schedule exported as PDF') },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Class Schedule',
          headerRight: () => (
            <TouchableOpacity onPress={handleExportSchedule} style={{ marginRight: 16 }}>
              <Ionicons name="download-outline" size={24} color={COLORS.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* View Mode Toggle */}
        <View style={styles.viewModeContainer}>
          <TouchableOpacity
            style={[styles.viewModeButton, viewMode === 'daily' && styles.viewModeButtonActive]}
            onPress={() => setViewMode('daily')}>
            <Text style={[styles.viewModeText, viewMode === 'daily' && styles.viewModeTextActive]}>
              Daily
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewModeButton, viewMode === 'weekly' && styles.viewModeButtonActive]}
            onPress={() => setViewMode('weekly')}>
            <Text style={[styles.viewModeText, viewMode === 'weekly' && styles.viewModeTextActive]}>
              Weekly
            </Text>
          </TouchableOpacity>
        </View>

        {viewMode === 'daily' ? (
          <>
            {/* Day Selector */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daySelector}>
              {daysOfWeek.map((day) => (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayButton, selectedDay === day && styles.dayButtonActive]}
                  onPress={() => setSelectedDay(day)}>
                  <Text style={[styles.dayText, selectedDay === day && styles.dayTextActive]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Today's Classes */}
            <Text style={styles.sectionTitle}>{selectedDay}'s Classes</Text>
            {todayClasses.length > 0 ? (
              todayClasses.map((classItem) => (
                <TouchableOpacity
                  key={classItem.id}
                  style={styles.classCard}
                  onPress={() => handleClassPress(classItem)}>
                  <View
                    style={[styles.classColorBar, { backgroundColor: courseColors[classItem.code] }]}
                  />
                  <View style={styles.classContent}>
                    <View style={styles.classHeader}>
                      <Text style={styles.className}>{classItem.course}</Text>
                      <Text style={styles.classCode}>{classItem.code}</Text>
                    </View>
                    <View style={styles.classDetails}>
                      <View style={styles.classDetailItem}>
                        <Ionicons name="time-outline" size={16} color={COLORS.gray600} />
                        <Text style={styles.classDetailText}>{classItem.time}</Text>
                      </View>
                      <View style={styles.classDetailItem}>
                        <Ionicons name="location-outline" size={16} color={COLORS.gray600} />
                        <Text style={styles.classDetailText}>{classItem.room}</Text>
                      </View>
                      <View style={styles.classDetailItem}>
                        <Ionicons name="person-outline" size={16} color={COLORS.gray600} />
                        <Text style={styles.classDetailText}>{classItem.instructor}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="calendar-outline" size={64} color={COLORS.gray400} />
                <Text style={styles.emptyText}>No classes scheduled</Text>
              </View>
            )}
          </>
        ) : (
          <>
            {/* Weekly View */}
            <Text style={styles.sectionTitle}>Weekly Schedule</Text>
            {daysOfWeek.map((day) => (
              <View key={day} style={styles.weekDaySection}>
                <Text style={styles.weekDayTitle}>{day}</Text>
                {scheduleData[day] && scheduleData[day].length > 0 ? (
                  scheduleData[day].map((classItem) => (
                    <TouchableOpacity
                      key={classItem.id}
                      style={styles.weekClassItem}
                      onPress={() => handleClassPress(classItem)}>
                      <View
                        style={[
                          styles.weekClassColor,
                          { backgroundColor: courseColors[classItem.code] },
                        ]}
                      />
                      <View style={styles.weekClassInfo}>
                        <Text style={styles.weekClassName}>{classItem.course}</Text>
                        <Text style={styles.weekClassTime}>{classItem.time}</Text>
                      </View>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.noClassText}>No classes</Text>
                )}
              </View>
            ))}
          </>
        )}
      </ScrollView>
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
  viewModeContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewModeButtonActive: {
    backgroundColor: COLORS.primary,
  },
  viewModeText: {
    fontSize: 14,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  viewModeTextActive: {
    color: COLORS.white,
  },
  daySelector: {
    marginBottom: 20,
  },
  dayButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginRight: 12,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  dayButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayText: {
    fontSize: 14,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  dayTextActive: {
    color: COLORS.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
  },
  classCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  classColorBar: {
    width: 6,
  },
  classContent: {
    flex: 1,
    padding: 16,
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
  },
  classCode: {
    fontSize: 12,
    color: COLORS.gray500,
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  classDetails: {
    gap: 8,
  },
  classDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  classDetailText: {
    fontSize: 14,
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
  weekDaySection: {
    marginBottom: 24,
  },
  weekDayTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  weekClassItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  weekClassColor: {
    width: 4,
  },
  weekClassInfo: {
    flex: 1,
    padding: 12,
  },
  weekClassName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  weekClassTime: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  noClassText: {
    fontSize: 14,
    color: COLORS.gray400,
    fontStyle: 'italic',
  },
});

export default ScheduleScreen;
