import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    Image,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext'; // Import useAuth

// --- Colors based on the design ---
const COLORS = {
  primary: '#2563eb', // blue-600
  secondary: '#64748b', // gray-500
  accent: '#f59e0b', // amber-500 (Used accent from HTML config)
  danger: '#ef4444', // red-500
  success: '#10b981', // emerald-500
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray600: '#4b5563', // gray-600
  gray700: '#374151', // gray-700
  gray900: '#111827', // gray-900
  white: '#ffffff',
  blue50: '#eff6ff',
};

// --- Mock Data (User Profile Info) ---
const userProfile = {
    name: 'Priya Sharma', // Student Name
    title: 'Computer Science Student', // Example title
    bio: 'Aspiring software developer interested in AI and mobile apps.',
    email: 'priya.sharma@university.edu',
    avatarUrl: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
};

// FAQ Data
const faqData = [
    {
        id: '1',
        question: 'How do I reset my password?',
        answer: 'Go to Account & Security section and click on "Change Password". You will receive a password reset link via email.'
    },
    {
        id: '2',
        question: 'How can I view my grades?',
        answer: 'Navigate to the Grades section from the dashboard. You can view all your grades organized by course and assignment type.'
    },
    {
        id: '3',
        question: 'Where can I find course materials?',
        answer: 'Course materials are available in the Courses section. Click on any course card and select "View Materials" to access PDFs, videos, and other resources.'
    },
    {
        id: '4',
        question: 'How do I submit assignments?',
        answer: 'Go to the Assignments page, select the assignment you want to submit, and click on "Submit Assignment". You can upload files and add comments before submitting.'
    },
    {
        id: '5',
        question: 'Can I customize notification preferences?',
        answer: 'Yes! Go to Settings > Notification Center to customize what notifications you receive and how you receive them (push, email, or both).'
    },
];

// Notification Categories
const notificationCategories = [
    { id: 'assignments', label: 'Assignments & Deadlines', icon: 'document-text-outline' },
    { id: 'grades', label: 'Grades & Results', icon: 'trophy-outline' },
    { id: 'messages', label: 'Messages & Announcements', icon: 'mail-outline' },
    { id: 'attendance', label: 'Attendance Alerts', icon: 'calendar-outline' },
    { id: 'courses', label: 'Course Updates', icon: 'book-outline' },
];
// ------------------------------------

const SettingsScreen = () => {
  const router = useRouter();
  const { logout } = useAuth(); // Get logout function from context
  const [displayName, setDisplayName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [bio, setBio] = useState(userProfile.bio);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [assignmentReminders, setAssignmentReminders] = useState(true);
  const [gradeNotifications, setGradeNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [selectedFAQ, setSelectedFAQ] = useState(null);

  const handleSaveChanges = () => {
    Alert.alert(
      'Save Changes',
      'Are you sure you want to save these changes?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: () => {
            // Simulate save
            Alert.alert('Success', 'Your settings have been saved successfully!');
          }
        }
      ]
    );
  };

  const handleChangePassword = () => {
    Alert.alert(
      'Change Password',
      'You will receive a password reset link via email.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Link',
          onPress: () => {
            Alert.alert('Email Sent', 'A password reset link has been sent to your email.');
          }
        }
      ]
    );
  };

  const handleUploadPicture = () => {
    Alert.alert(
      'Upload Picture',
      'Choose an option',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Photo', onPress: () => Alert.alert('Camera', 'Camera functionality would open here') },
        { text: 'Choose from Gallery', onPress: () => Alert.alert('Gallery', 'Gallery would open here') },
      ]
    );
  };

  const handleLogout = () => {
      Alert.alert(
          "Logout",
          "Are you sure you want to log out?",
          [
              { text: "Cancel", style: "cancel" },
              { text: "Logout", style: "destructive", onPress: () => {
                  logout();
                  router.replace('/'); // Redirect to login
              }}
          ]
      );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: 'Settings' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* --- Profile Picture Section --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Profile Picture</Text>
          <View style={styles.profilePicContainer}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: userProfile.avatarUrl }} style={styles.avatar} />
              <TouchableOpacity style={styles.cameraButton} onPress={handleUploadPicture}>
                <Ionicons name="camera" size={16} color={COLORS.white} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.uploadButton} onPress={handleUploadPicture}>
              <Text style={styles.uploadButtonText}>Upload New Picture</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* --- Personal Information Section --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Personal Information</Text>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Display Name</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
            />
          </View>
           <View style={styles.formGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize='none'
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Bio</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                placeholder="Tell us about yourself..."
              />
            </View>
        </View>

        {/* --- Account & Security Section --- */}
        <View style={styles.card}>
            <Text style={styles.cardTitle}>Account & Security</Text>
             <TouchableOpacity style={styles.settingItem} onPress={handleChangePassword}>
                 <Ionicons name="lock-closed-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>Change Password</Text>
                 <Ionicons name="chevron-forward-outline" size={20} color={COLORS.gray400} />
             </TouchableOpacity>
             <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Privacy', 'Privacy settings would be shown here')}>
                 <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>Privacy Settings</Text>
                 <Ionicons name="chevron-forward-outline" size={20} color={COLORS.gray400} />
             </TouchableOpacity>
        </View>

        {/* --- NEW: Appearance Section --- */}
        <View style={styles.card}>
            <Text style={styles.cardTitle}>Appearance</Text>
             <View style={styles.settingItem}>
                 <Ionicons name={darkMode ? "moon" : "sunny-outline"} size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>Dark Mode</Text>
                 <Switch
                    trackColor={{ false: COLORS.gray300, true: COLORS.primary }}
                    thumbColor={COLORS.white}
                    ios_backgroundColor={COLORS.gray300}
                    onValueChange={() => {
                        setDarkMode(!darkMode);
                        Alert.alert('Dark Mode', darkMode ? 'Dark mode disabled' : 'Dark mode enabled (Coming soon!)');
                    }}
                    value={darkMode}
                 />
             </View>
             <View style={styles.infoBox}>
                 <Ionicons name="information-circle-outline" size={16} color={COLORS.primary} />
                 <Text style={styles.infoText}>Dark mode will be applied across the entire app</Text>
             </View>
        </View>

        {/* --- Notification Preferences Section --- */}
        <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Notification Preferences</Text>
                <TouchableOpacity onPress={() => setShowNotificationCenter(true)}>
                    <Text style={styles.viewAllLink}>Manage All</Text>
                </TouchableOpacity>
            </View>
             <View style={styles.settingItem}>
                 <Ionicons name="notifications-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>Push Notifications</Text>
                 <Switch
                    trackColor={{ false: COLORS.gray300, true: COLORS.primary }}
                    thumbColor={COLORS.white}
                    ios_backgroundColor={COLORS.gray300}
                    onValueChange={() => setPushNotifications(previousState => !previousState)}
                    value={pushNotifications}
                 />
             </View>
             <View style={styles.settingItem}>
                 <Ionicons name="mail-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>Email Notifications</Text>
                  <Switch
                     trackColor={{ false: COLORS.gray300, true: COLORS.primary }}
                     thumbColor={COLORS.white}
                     ios_backgroundColor={COLORS.gray300}
                     onValueChange={() => setEmailNotifications(previousState => !previousState)}
                     value={emailNotifications}
                  />
             </View>
             <View style={styles.settingItem}>
                 <Ionicons name="calendar-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>Assignment Reminders</Text>
                  <Switch
                     trackColor={{ false: COLORS.gray300, true: COLORS.primary }}
                     thumbColor={COLORS.white}
                     ios_backgroundColor={COLORS.gray300}
                     onValueChange={() => setAssignmentReminders(previousState => !previousState)}
                     value={assignmentReminders}
                  />
             </View>
             <View style={styles.settingItem}>
                 <Ionicons name="trophy-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>Grade Notifications</Text>
                  <Switch
                     trackColor={{ false: COLORS.gray300, true: COLORS.primary }}
                     thumbColor={COLORS.white}
                     ios_backgroundColor={COLORS.gray300}
                     onValueChange={() => setGradeNotifications(previousState => !previousState)}
                     value={gradeNotifications}
                  />
             </View>
        </View>

        {/* --- NEW: Help & Support Section --- */}
        <View style={styles.card}>
            <Text style={styles.cardTitle}>Help & Support</Text>
             <TouchableOpacity style={styles.settingItem} onPress={() => setShowHelpModal(true)}>
                 <Ionicons name="help-circle-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>FAQs & Tutorials</Text>
                 <Ionicons name="chevron-forward-outline" size={20} color={COLORS.gray400} />
             </TouchableOpacity>
             <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Contact Support', 'Email: support@reportify.edu\nPhone: +1 (555) 123-4567')}>
                 <Ionicons name="chatbubbles-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>Contact Support</Text>
                 <Ionicons name="chevron-forward-outline" size={20} color={COLORS.gray400} />
             </TouchableOpacity>
             <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('About', 'Reportify v1.0.0\nDeveloped with ❤️ for students')}>
                 <Ionicons name="information-circle-outline" size={20} color={COLORS.gray600} style={styles.settingIcon} />
                 <Text style={styles.settingText}>About Reportify</Text>
                 <Ionicons name="chevron-forward-outline" size={20} color={COLORS.gray400} />
             </TouchableOpacity>
        </View>

        {/* --- Logout Button --- */}
        <View style={styles.card}>
             <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
                 <Ionicons name="log-out-outline" size={20} color={COLORS.danger} style={styles.settingIcon} />
                 <Text style={styles.logoutText}>Log Out</Text>
             </TouchableOpacity>
        </View>

      </ScrollView>

      {/* --- Save Button --- */}
      <View style={styles.saveButtonContainer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveChanges}>
              <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
      </View>

      {/* --- NEW: Notification Center Modal --- */}
      <Modal
        visible={showNotificationCenter}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNotificationCenter(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notification Center</Text>
              <TouchableOpacity onPress={() => setShowNotificationCenter(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <Text style={styles.modalSectionTitle}>Choose what notifications you want to receive</Text>
              {notificationCategories.map((category) => (
                <View key={category.id} style={styles.notificationItem}>
                  <View style={styles.notificationLeft}>
                    <Ionicons name={category.icon} size={22} color={COLORS.primary} />
                    <View style={styles.notificationInfo}>
                      <Text style={styles.notificationLabel}>{category.label}</Text>
                      <Text style={styles.notificationSubtext}>Get updates via push and email</Text>
                    </View>
                  </View>
                  <Switch
                    trackColor={{ false: COLORS.gray300, true: COLORS.primary }}
                    thumbColor={COLORS.white}
                    ios_backgroundColor={COLORS.gray300}
                    value={true}
                  />
                </View>
              ))}
              <View style={styles.notificationTiming}>
                <Text style={styles.timingTitle}>Quiet Hours</Text>
                <Text style={styles.timingSubtext}>Mute notifications during these times</Text>
                <View style={styles.timingRow}>
                  <View style={styles.timeBox}>
                    <Text style={styles.timeLabel}>From</Text>
                    <Text style={styles.timeValue}>10:00 PM</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={20} color={COLORS.gray400} />
                  <View style={styles.timeBox}>
                    <Text style={styles.timeLabel}>To</Text>
                    <Text style={styles.timeValue}>7:00 AM</Text>
                  </View>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* --- NEW: Help & Support Modal --- */}
      <Modal
        visible={showHelpModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowHelpModal(false)}>
        <SafeAreaView style={styles.helpModalContainer}>
          <View style={styles.helpHeader}>
            <TouchableOpacity onPress={() => setShowHelpModal(false)}>
              <Ionicons name="arrow-back" size={24} color={COLORS.gray900} />
            </TouchableOpacity>
            <Text style={styles.helpTitle}>Help & Support</Text>
            <View style={{ width: 24 }} />
          </View>
          <ScrollView style={styles.helpContent}>
            <View style={styles.helpSection}>
              <Text style={styles.helpSectionTitle}>Frequently Asked Questions</Text>
              {faqData.map((faq) => (
                <TouchableOpacity 
                  key={faq.id}
                  style={styles.faqItem}
                  onPress={() => setSelectedFAQ(selectedFAQ === faq.id ? null : faq.id)}>
                  <View style={styles.faqHeader}>
                    <Text style={styles.faqQuestion}>{faq.question}</Text>
                    <Ionicons 
                      name={selectedFAQ === faq.id ? "chevron-up" : "chevron-down"} 
                      size={20} 
                      color={COLORS.gray600} 
                    />
                  </View>
                  {selectedFAQ === faq.id && (
                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.helpSection}>
              <Text style={styles.helpSectionTitle}>Video Tutorials</Text>
              <TouchableOpacity style={styles.tutorialCard}>
                <View style={styles.tutorialIcon}>
                  <Ionicons name="play-circle" size={32} color={COLORS.primary} />
                </View>
                <View style={styles.tutorialInfo}>
                  <Text style={styles.tutorialTitle}>Getting Started with Reportify</Text>
                  <Text style={styles.tutorialDuration}>5:30 mins</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tutorialCard}>
                <View style={styles.tutorialIcon}>
                  <Ionicons name="play-circle" size={32} color={COLORS.primary} />
                </View>
                <View style={styles.tutorialInfo}>
                  <Text style={styles.tutorialTitle}>How to Submit Assignments</Text>
                  <Text style={styles.tutorialDuration}>3:45 mins</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tutorialCard}>
                <View style={styles.tutorialIcon}>
                  <Ionicons name="play-circle" size={32} color={COLORS.primary} />
                </View>
                <View style={styles.tutorialInfo}>
                  <Text style={styles.tutorialTitle}>Understanding Your Analytics</Text>
                  <Text style={styles.tutorialDuration}>4:20 mins</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.helpSection}>
              <Text style={styles.helpSectionTitle}>Contact Support</Text>
              <View style={styles.contactCard}>
                <Ionicons name="mail" size={24} color={COLORS.primary} />
                <View style={styles.contactInfo}>
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactValue}>support@reportify.edu</Text>
                </View>
              </View>
              <View style={styles.contactCard}>
                <Ionicons name="call" size={24} color={COLORS.primary} />
                <View style={styles.contactInfo}>
                  <Text style={styles.contactLabel}>Phone</Text>
                  <Text style={styles.contactValue}>+1 (555) 123-4567</Text>
                </View>
              </View>
              <View style={styles.contactCard}>
                <Ionicons name="time" size={24} color={COLORS.primary} />
                <View style={styles.contactInfo}>
                  <Text style={styles.contactLabel}>Support Hours</Text>
                  <Text style={styles.contactValue}>Mon-Fri: 9AM - 6PM EST</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

       {/* Bottom Navigation is part of the layout, not this screen */}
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
    paddingBottom: 90, // Space for the save button
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16, // Use p-6 equivalent paddingHorizontal/Vertical if needed
    marginBottom: 24, // space-y-6
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2, // shadow-sm
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  cardTitle: {
    fontSize: 18, // text-lg
    fontWeight: '600', // font-semibold
    color: COLORS.gray900,
    marginBottom: 16, // mb-4
  },
  profilePicContainer: {
    alignItems: 'center',
    gap: 16, // space-y-4
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 96, // w-24
    height: 96, // h-24
    borderRadius: 48, // rounded-full
    borderWidth: 4, // border-4
    borderColor: COLORS.gray200,
    objectFit: 'cover', // object-cover
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0, // Adjusted from -bottom-1
    right: 0, // Adjusted from -right-1
    backgroundColor: COLORS.primary,
    borderRadius: 16, // rounded-full
    padding: 8, // p-2
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8, // shadow-lg
  },
  uploadButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24, // px-6
    paddingVertical: 10, // py-2
    borderRadius: 8, // rounded-lg
  },
  uploadButtonText: {
    color: COLORS.white,
    fontWeight: '500', // font-medium
  },
  formGroup: {
    marginBottom: 16, // space-y-4 (applied to parent div)
  },
  label: {
    fontSize: 14, // text-sm
    fontWeight: '500', // font-medium
    color: COLORS.gray700,
    marginBottom: 8, // mb-2
  },
  input: {
    width: '100%',
    paddingHorizontal: 16, // px-4
    paddingVertical: 14, // py-3 adjusted
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8, // rounded-lg
    backgroundColor: COLORS.white, // Ensure background for border visibility
    fontSize: 16,
    color: COLORS.gray900,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12, // Adjust padding as needed
      borderBottomWidth: 1,
      borderBottomColor: COLORS.gray100,
  },
  settingIcon: {
      marginRight: 12,
  },
  settingText: {
      flex: 1, // Take available space
      fontSize: 16,
      color: COLORS.gray700,
  },
   logoutItem: {
       flexDirection: 'row',
       alignItems: 'center',
       paddingVertical: 12,
   },
   logoutText: {
       flex: 1,
       fontSize: 16,
       color: COLORS.danger, // Use danger color for logout
       fontWeight: '500',
   },
  saveButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    padding: 16, // p-4
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  saveButton: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 14, // py-3
    borderRadius: 8, // rounded-lg
    alignItems: 'center',
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 18, // text-lg
    fontWeight: '500', // font-medium
  },
  // NEW: Appearance Styles
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: COLORS.blue50,
    borderRadius: 8,
    marginTop: 12,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.gray600,
    flex: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllLink: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  // NEW: Notification Center Modal Styles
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
  modalSectionTitle: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 16,
  },
  notificationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  notificationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  notificationInfo: {
    flex: 1,
  },
  notificationLabel: {
    fontSize: 16,
    color: COLORS.gray900,
    fontWeight: '500',
  },
  notificationSubtext: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 2,
  },
  notificationTiming: {
    marginTop: 24,
    padding: 16,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
  },
  timingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  timingSubtext: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 16,
  },
  timingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  timeBox: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    minWidth: 100,
  },
  timeLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  // NEW: Help Modal Styles
  helpModalContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  helpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  helpContent: {
    flex: 1,
    padding: 16,
  },
  helpSection: {
    marginBottom: 32,
  },
  helpSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
  },
  faqItem: {
    marginBottom: 12,
    padding: 16,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    fontSize: 14,
    color: COLORS.gray700,
    marginTop: 12,
    lineHeight: 20,
  },
  tutorialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    marginBottom: 12,
    gap: 16,
  },
  tutorialIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tutorialInfo: {
    flex: 1,
  },
  tutorialTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  tutorialDuration: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.gray50,
    borderRadius: 12,
    marginBottom: 12,
    gap: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
});

export default SettingsScreen;