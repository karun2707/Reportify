import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const COLORS = {
  primary: '#374151',
  lightGray: '#f8fafc',
  darkGray: '#6b7280',
  mediumGray: '#aaa',
  white: '#fff',
  border: '#e5e7eb',
};

const CreateCourseScreen = () => {
  const router = useRouter();
  const { createCourse } = useData();
  const { auth } = useAuth();
  
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [semester, setSemester] = useState('Semester VIII');
  const [department, setDepartment] = useState('');
  const [schedule, setSchedule] = useState('');
  const [room, setRoom] = useState('');
  const [totalClasses, setTotalClasses] = useState('');
  const [loading, setLoading] = useState(false);

  // Departments aligned with Semester VIII syllabus categories
  const departments = [
    'Computer Science', 
    'Management Science',
    'Professional Elective',
    'EEC'
  ];

  const semesters = ['Semester VIII'];

  // Course names for Semester VIII syllabus
  const courseNames = [
    'Marketing Research & Marketing Management',
    'Services Science & Service Operational Management',
    'IT Project Management',
    'Elective V',
    'Elective VI',
    'Project Evaluation II'
  ];

  const handleCreateCourse = async () => {
    if (!code || !name || !semester || !department || !schedule || !room || !totalClasses) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    setLoading(true);
    
    try {
      const courseData = {
        code,
        name,
        semester,
        teacherId: auth.userId, // Current logged-in teacher
        department,
        schedule,
        room,
        totalClasses: parseInt(totalClasses),
      };

      const result = await createCourse(courseData);
      Alert.alert('Success', `Course created successfully!\nCourse Code: ${code}`);
      router.back();
    } catch (error) {
      console.error('Error creating course:', error);
      Alert.alert('Error', error.message || 'Failed to create course. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Create New Course', headerStyle: { backgroundColor: COLORS.primary }, headerTintColor: '#fff' }} />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Form Fields */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Course Code *</Text>
          <Ionicons
            name="barcode-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter course code (e.g., BA19801, CB19841)"
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Course Name *</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => {
              Alert.alert(
                'Select Course Name',
                '',
                courseNames.map(courseName => ({
                  text: courseName,
                  onPress: () => setName(courseName)
                })).concat([{text: 'Custom', onPress: () => setName('')}, {text: 'Cancel', style: 'cancel'}])
              );
            }}
            disabled={loading}>
            <Ionicons
              name="book-outline"
              size={20}
              color={COLORS.mediumGray}
              style={styles.pickerIcon}
            />
            <Text style={name ? styles.pickerTextSelected : styles.pickerTextPlaceholder}>
              {name || 'Select course name'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={COLORS.mediumGray} />
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Semester *</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => {
              Alert.alert(
                'Select Semester',
                '',
                semesters.map(sem => ({
                  text: sem,
                  onPress: () => setSemester(sem)
                })).concat([{text: 'Cancel', style: 'cancel'}])
              );
            }}
            disabled={loading}>
            <Ionicons
              name="calendar-outline"
              size={20}
              color={COLORS.mediumGray}
              style={styles.pickerIcon}
            />
            <Text style={semester ? styles.pickerTextSelected : styles.pickerTextPlaceholder}>
              {semester || 'Select semester'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={COLORS.mediumGray} />
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Department *</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => {
              Alert.alert(
                'Select Department',
                '',
                departments.map(dept => ({
                  text: dept,
                  onPress: () => setDepartment(dept)
                })).concat([{text: 'Cancel', style: 'cancel'}])
              );
            }}
            disabled={loading}>
            <Ionicons
              name="business-outline"
              size={20}
              color={COLORS.mediumGray}
              style={styles.pickerIcon}
            />
            <Text style={department ? styles.pickerTextSelected : styles.pickerTextPlaceholder}>
              {department || 'Select department'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={COLORS.mediumGray} />
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Schedule *</Text>
          <Ionicons
            name="time-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter schedule (e.g., Mon/Wed 10:00-11:30 AM)"
            value={schedule}
            onChangeText={setSchedule}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Room *</Text>
          <Ionicons
            name="location-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter room number"
            value={room}
            onChangeText={setRoom}
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Total Classes *</Text>
          <Ionicons
            name="school-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter total number of classes"
            value={totalClasses}
            onChangeText={setTotalClasses}
            keyboardType="numeric"
            editable={!loading}
          />
        </View>

        {/* Create Button */}
        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleCreateCourse}
          disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Create Course'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
  },
  scrollContainer: {
    padding: 24,
  },
  formGroup: {
    marginBottom: 20,
    position: 'relative',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.darkGray,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 16,
    paddingLeft: 44,
    paddingRight: 16,
    fontSize: 16,
    color: '#111827',
  },
  icon: {
    position: 'absolute',
    left: 14,
    top: 51,
    zIndex: 1,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  picker: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 16,
    paddingLeft: 44,
    paddingRight: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerIcon: {
    position: 'absolute',
    left: 14,
  },
  pickerTextPlaceholder: {
    flex: 1,
    fontSize: 16,
    color: COLORS.mediumGray,
  },
  pickerTextSelected: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
});

export default CreateCourseScreen;