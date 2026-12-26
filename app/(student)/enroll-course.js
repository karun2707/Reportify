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
  primary: '#3BBFAD',
  lightGray: '#f8fafb',
  darkGray: '#6b7280',
  mediumGray: '#aaa',
  white: '#fff',
  border: '#e5e7eb',
};

const EnrollCourseScreen = () => {
  const router = useRouter();
  const { getCourseById, updateUser } = useData();
  const { auth } = useAuth();
  
  const [courseCode, setCourseCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEnroll = async () => {
    if (!courseCode) {
      Alert.alert('Error', 'Please enter a course code.');
      return;
    }

    setLoading(true);
    
    try {
      // First, try to find the course by code
      // We'll need to fetch all courses and find by code since there's no direct API for course code lookup
      // For now, we'll simulate this by assuming we have the course ID
      // In a real implementation, we'd need an API endpoint to get course by code
      
      // For demonstration purposes, we'll just use the course code as the ID
      // In a real implementation, you'd have an API call like:
      // const course = await getCourseByCode(courseCode);
      
      // Simulating the process with a simple approach
      Alert.alert(
        'Confirm Enrollment',
        `Are you sure you want to enroll in course: ${courseCode}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enroll',
            onPress: async () => {
              try {
                // Update user's courseIds to include this course
                const updatedUser = {
                  ...auth.user,
                  courseIds: [...(auth.user.courseIds || []), courseCode]
                };
                
                await updateUser(auth.userId, updatedUser);
                Alert.alert('Success', `Successfully enrolled in course: ${courseCode}`);
                router.back();
              } catch (error) {
                console.error('Error enrolling in course:', error);
                Alert.alert('Error', 'Failed to enroll in course. Please try again.');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error enrolling in course:', error);
      Alert.alert('Error', error.message || 'Failed to enroll in course. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Enroll in Course', headerStyle: { backgroundColor: COLORS.primary }, headerTintColor: '#fff' }} />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Instructions */}
        <View style={styles.instructionContainer}>
          <Text style={styles.instructionTitle}>How to Enroll</Text>
          <Text style={styles.instructionText}>Ask your teacher for the course code and enter it below to join the course.</Text>
        </View>

        {/* Form Field */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Course Code</Text>
          <Ionicons
            name="barcode-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter course code (e.g., BA19801, CB19841)"
            value={courseCode}
            onChangeText={setCourseCode}
            autoCapitalize="characters"
            editable={!loading}
          />
        </View>

        {/* Enroll Button */}
        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleEnroll}
          disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Enrolling...' : 'Enroll in Course'}</Text>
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
  instructionContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGray,
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    color: COLORS.darkGray,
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
});

export default EnrollCourseScreen;