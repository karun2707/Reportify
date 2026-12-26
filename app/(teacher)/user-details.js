import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useData } from '../context/DataContext'; // --- Import the icon library ---



const UserDetailsScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { getUserById, getUserCourses, calculateStudentGPA, deleteUser } = useData();
  
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [gpa, setGpa] = useState('0.00');

  useEffect(() => {
    const fetchUserData = async () => {
      if (params.id) {
        try {
          const fetchedUser = await getUserById(params.id);
          setUser(fetchedUser);
          
          if (fetchedUser) {
            const userCourses = await getUserCourses(params.id);
            setCourses(userCourses);
            
            if (fetchedUser.role === 'student') {
              const studentGpa = await calculateStudentGPA(params.id);
              setGpa(studentGpa);
            }
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      }
    };
    fetchUserData();
  }, [params.id]);

  const handleResetPassword = () => {
    Alert.alert(
      'Reset Password',
      `Are you sure you want to send a password reset link to ${user.email}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Link',
          onPress: () => {
            console.log('Password reset link sent for user:', user.id);
            Alert.alert('Success', 'Reset link sent.');
          },
        },
      ]
    );
  };

  const handleDeleteUser = () => {
    Alert.alert(
      'Delete User',
      `Are you sure you want to permanently delete ${user.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteUser(params.id);
            Alert.alert('Success', 'User has been deleted.');
            router.back();
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Loading...' }} />
        <View style={styles.loadingContainer}>
          <Text>Loading user data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: user.name, headerStyle: { backgroundColor: '#374151' }, headerTintColor: '#fff' }} />

      <ScrollView style={styles.content}>
        {/* --- Profile Summary --- */}
        <View style={styles.profileHeader}>
          {user.photo ? (
            <Image source={{ uri: user.photo }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user.name.split(' ').map(n => n[0]).join('')}
              </Text>
            </View>
          )}
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>{user.role.toUpperCase()}</Text>
          </View>
        </View>

        {/* --- Information Fields --- */}
        <View style={styles.infoContainer}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Full Name</Text>
            <Text style={styles.infoValue}>{user.name}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Email Address</Text>
            <Text style={styles.infoValue}>{user.email}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>User Role</Text>
            <Text style={styles.infoValue}>{user.role}</Text>
          </View>
          {user.department && (
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Department</Text>
              <Text style={styles.infoValue}>{user.department}</Text>
            </View>
          )}
          {user.rollNo && (
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Roll Number</Text>
              <Text style={styles.infoValue}>{user.rollNo}</Text>
            </View>
          )}
          {user.role === 'student' && (
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Current GPA</Text>
              <Text style={[styles.infoValue, { color: '#10b981' }]}>{gpa}</Text>
            </View>
          )}
        </View>

        {/* Courses Section */}
        {courses.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {user.role === 'student' ? 'Enrolled Courses' : 'Teaching Courses'}
            </Text>
            {courses.map((course) => (
              <View key={course.id} style={styles.courseCard}>
                <View style={styles.courseHeader}>
                  <Text style={styles.courseCode}>{course.code}</Text>
                  <Text style={styles.courseName}>{course.name}</Text>
                </View>
                {user.role === 'teacher' && (
                  <Text style={styles.courseInfo}>{course.students?.length || 0} students enrolled</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* --- Action Buttons --- */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => Alert.alert('Edit User', 'Edit user screen not built yet.')}>
            <Ionicons name="create-outline" size={20} color="#fff" style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Edit User Details</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={handleResetPassword}>
            <Ionicons name="key-outline" size={20} color="#6200ee" style={styles.buttonIcon} />
            <Text style={styles.buttonSecondaryText}>Reset Password</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonDestructive]}
            onPress={handleDeleteUser}>
            <Ionicons name="trash-outline" size={20} color="#ef4444" style={styles.buttonIcon} />
            <Text style={styles.buttonDestructiveText}>Delete User</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#6200ee',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 40,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  email: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  infoContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  infoBox: {
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  buttonContainer: {
    marginTop: 32,
  },
  button: {
    backgroundColor: '#6200ee',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
    flexDirection: 'row', // --- Align icon and text ---
    justifyContent: 'center', // --- Center content ---
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonSecondary: {
    backgroundColor: '#fff',
    borderColor: '#6200ee',
    borderWidth: 1,
  },
  buttonSecondaryText: {
    color: '#6200ee',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDestructive: {
    backgroundColor: 'transparent',
    borderColor: '#ef4444',
    borderWidth: 1,
    marginTop: 8,
    elevation: 0,
  },
  buttonDestructiveText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '500',
  },
  buttonIcon: {
    marginRight: 10, // --- Space between icon and text ---
  },
});

export default UserDetailsScreen;