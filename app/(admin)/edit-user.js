import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useData } from '../context/DataContext';

const COLORS = {
  primary: '#374151',
  lightGray: '#f8fafc',
  darkGray: '#6b7280',
  mediumGray: '#aaa',
  white: '#fff',
  border: '#e5e7eb',
};

const EditUserScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getUserById, updateUser } = useData();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [year, setYear] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRolePicker, setShowRolePicker] = useState(false);
  const [showDepartmentPicker, setShowDepartmentPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const roles = ['student', 'teacher', 'admin'];
  const departments = [
    'Computer Science', 
    'Management Science',
    'Professional Elective',
    'EEC',
    'Administration'
  ];

  const years = ['1', '2', '3', '4'];

  useEffect(() => {
    loadUserData();
  }, [id]);

  const loadUserData = async () => {
    try {
      const user = await getUserById(id);
      if (user) {
        setName(user.name || '');
        setEmail(user.email || '');
        setRole(user.role || '');
        setDepartment(user.department || '');
        setRollNo(user.rollNo || '');
        setYear(user.year ? user.year.toString() : '');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert('Error', 'Failed to load user data. Please try again.');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleUpdateUser = async () => {
    if (!name || !email || !role) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    
    if (password && password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }
    
    // Validate student needs roll number and year
    if (role === 'student' && (!rollNo || !year)) {
      Alert.alert('Error', 'Students require both a roll number and year.');
      return;
    }
    
    setLoading(true);
    
    try {
      const userData = {
        name,
        email,
        role,
        department: department || 'Not specified',
      };
      
      // Add roll number and year for students
      if (role === 'student') {
        userData.rollNo = rollNo;
        userData.year = parseInt(year);
      }
      
      // Only add password if it's provided
      if (password) {
        userData.password = password;
      }
      
      await updateUser(id, userData);
      Alert.alert('Success', 'User updated successfully!');
      router.back();
    } catch (error) {
      console.error('Error updating user:', error);
      Alert.alert('Error', error.message || 'Failed to update user. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Edit User', headerStyle: { backgroundColor: COLORS.primary }, headerTintColor: '#fff' }} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading user data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Edit User', headerStyle: { backgroundColor: COLORS.primary }, headerTintColor: '#fff' }} />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Form Fields */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Full Name *</Text>
          <Ionicons
            name="person-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter full name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Email Address *</Text>
          <Ionicons
            name="mail-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!loading}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>User Role *</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowRolePicker(true)}
            disabled={loading}>
            <Ionicons
              name="briefcase-outline"
              size={20}
              color={COLORS.mediumGray}
              style={styles.pickerIcon}
            />
            <Text style={role ? styles.pickerTextSelected : styles.pickerTextPlaceholder}>
              {role || 'Select role'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={COLORS.mediumGray} />
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Department</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowDepartmentPicker(true)}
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
        
        {role === 'student' && (
          <>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Roll Number *</Text>
              <Ionicons
                name="card-outline"
                size={20}
                color={COLORS.mediumGray}
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder="Enter roll number"
                value={rollNo}
                onChangeText={setRollNo}
                autoCapitalize="characters"
                editable={!loading}
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Year *</Text>
              <TouchableOpacity
                style={styles.picker}
                onPress={() => {
                  Alert.alert(
                    'Select Year',
                    '',
                    years.map(year => ({
                      text: year,
                      onPress: () => setYear(year)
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
                <Text style={year ? styles.pickerTextSelected : styles.pickerTextPlaceholder}>
                  {year || 'Select year'}
                </Text>
                <Ionicons name="chevron-down" size={20} color={COLORS.mediumGray} />
              </TouchableOpacity>
            </View>
          </>
        )}
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Change Password</Text>
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter new password (optional)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
            editable={!loading}
          />
        </View>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Confirm New Password</Text>
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color={COLORS.mediumGray}
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Confirm new password (optional)"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={true}
            editable={!loading}
          />
        </View>

        {/* Update Button */}
        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleUpdateUser}
          disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Updating...' : 'Update User'}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Role Picker Modal */}
      <Modal
        visible={showRolePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowRolePicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Role</Text>
              <TouchableOpacity onPress={() => setShowRolePicker(false)}>
                <Ionicons name="close" size={24} color={COLORS.darkGray} />
              </TouchableOpacity>
            </View>
            {roles.map((r) => (
              <TouchableOpacity
                key={r}
                style={styles.modalItem}
                onPress={() => {
                  setRole(r);
                  setShowRolePicker(false);
                }}>
                <Text style={styles.modalItemText}>{r.charAt(0).toUpperCase() + r.slice(1)}</Text>
                {role === r && <Ionicons name="checkmark" size={24} color={COLORS.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Department Picker Modal */}
      <Modal
        visible={showDepartmentPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDepartmentPicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Department</Text>
              <TouchableOpacity onPress={() => setShowDepartmentPicker(false)}>
                <Ionicons name="close" size={24} color={COLORS.darkGray} />
              </TouchableOpacity>
            </View>
            {departments.map((dept) => (
              <TouchableOpacity
                key={dept}
                style={styles.modalItem}
                onPress={() => {
                  setDepartment(dept);
                  setShowDepartmentPicker(false);
                }}>
                <Text style={styles.modalItemText}>{dept}</Text>
                {department === dept && <Ionicons name="checkmark" size={24} color={COLORS.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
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
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  modalItemText: {
    fontSize: 16,
    color: '#111827',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.darkGray,
  },
});

export default EditUserScreen;