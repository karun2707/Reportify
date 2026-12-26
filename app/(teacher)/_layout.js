import COLORS from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import { useAuth } from '../context/AuthContext';

export default function TeacherLayout() {
  const { auth, logout } = useAuth();
  const router = useRouter();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const isMobile = screenWidth < 768; // Consider devices under 768px wide as mobile

  // Check if the user is logged in and has the 'teacher' role
  if (!auth.isLoggedIn || auth.role !== 'teacher') {
    // If not, redirect them to the login screen (root)
    return <Redirect href="/" />;
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home-outline', route: '/(teacher)/dashboard' },
    { id: 'courses', label: 'Courses', icon: 'book-outline', route: '/(teacher)/courses' },
    { id: 'gradebook', label: 'Gradebook', icon: 'school-outline', route: '/(teacher)/gradebook' },
    { id: 'analytics', label: 'Analytics', icon: 'analytics-outline', route: '/(teacher)/analytics' },
    { id: 'attendance', label: 'Attendance', icon: 'checkbox-outline', route: '/(teacher)/attendance' },
    { id: 'assignments', label: 'Assignments', icon: 'create-outline', route: '/(teacher)/assignments' },
    { id: 'messages', label: 'Messages', icon: 'chatbubble-outline', route: '/(teacher)/messages' },
    { id: 'schedule', label: 'Schedule', icon: 'time-outline', route: '/(teacher)/schedule' },
    { id: 'materials', label: 'Materials', icon: 'document-outline', route: '/(teacher)/materials' },
    { id: 'create-course', label: 'Create Course', icon: 'add-circle-outline', route: '/(teacher)/create-course' },
    { id: 'class-roster', label: 'Class Roster', icon: 'people-outline', route: '/(teacher)/class-roster' },
    { id: 'discussion-forum', label: 'Discussion Forum', icon: 'chatbubbles-outline', route: '/(teacher)/discussion-forum' },
    { id: 'settings', label: 'Settings', icon: 'settings-outline', route: '/(teacher)/settings' },
    { id: 'logout', label: 'Logout', icon: 'log-out-outline', route: null }, // Special logout item
  ];

  const handleLogout = () => {
    logout(); // Call the logout function from AuthContext
    router.replace('/'); // Redirect to home page after logout
  };

  // If they are a logged-in teacher, show the teacher screens with sidebar
  return (
    <ThemedView style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setSidebarVisible(!sidebarVisible)}
        >
          <Ionicons name={isMobile ? "menu-outline" : "menu"} size={24} color={COLORS.text} />
        </TouchableOpacity>
        
        <Text style={styles.topBarTitle}>Teacher Portal</Text>
        
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Sidebar Menu - Collapsible on mobile */}
        {(sidebarVisible || !isMobile) && (
          <View style={[styles.sidebar, isMobile && styles.sidebarMobile]}>
            <View style={styles.sidebarHeader}>
              <Text style={styles.sidebarTitle}>Navigation</Text>
              {isMobile && (
                <TouchableOpacity onPress={() => setSidebarVisible(false)}>
                  <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
              )}
            </View>
            
            <ScrollView style={styles.sidebarScroll}>
              {menuItems.map((item) => (
                <TouchableOpacity 
                  key={item.id} 
                  style={styles.menuItem} 
                  onPress={() => {
                    if (item.id === 'logout') {
                      handleLogout();
                    } else {
                      router.push(item.route);
                    }
                    isMobile && setSidebarVisible(false);
                  }}
                >
                  <Ionicons name={item.icon} size={20} color={COLORS.text} />
                  <Text style={styles.menuItemText}>{item.label}</Text>
                  {item.id !== 'logout' && (
                    <Ionicons name="chevron-forward-outline" size={16} color={COLORS.gray600} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Overlay for mobile sidebar */}
        {isMobile && sidebarVisible && (
          <TouchableOpacity
            style={styles.overlay}
            onPress={() => setSidebarVisible(false)}
          />
        )}

        {/* Page Content */}
        <View style={[styles.pageContent, isMobile && styles.pageContentMobile]}>
          <Stack screenOptions={{ headerShown: false }}>
            {/* Core Dashboard & Courses */}
            <Stack.Screen 
              name="dashboard" 
              options={{ 
                title: 'Teacher Dashboard',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="courses" 
              options={{ 
                title: 'Courses',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="gradebook" 
              options={{ 
                title: 'Gradebook',
                headerShown: true,
              }} 
            />
            
            {/* Analytics & Performance */}
            <Stack.Screen 
              name="analytics" 
              options={{ 
                title: 'Analytics',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="enhanced-analytics" 
              options={{ 
                title: 'Enhanced Analytics',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="enhanced-analytics-dashboard" 
              options={{ 
                title: 'Analytics Dashboard',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="performance-dashboard" 
              options={{ 
                title: 'Performance Dashboard',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="instructional-analytics" 
              options={{ 
                title: 'Instructional Analytics',
                headerShown: true,
              }} 
            />
            
            {/* Course Management */}
            <Stack.Screen 
              name="create-course" 
              options={{ 
                title: 'Create Course',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="class-roster" 
              options={{ 
                title: 'Class Roster',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="curriculum-planner" 
              options={{ 
                title: 'Curriculum Planner',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="materials" 
              options={{ 
                title: 'Materials',
                headerShown: true,
              }} 
            />
            
            {/* Assessment & Grading */}
            <Stack.Screen 
              name="assessment-builder" 
              options={{ 
                title: 'Assessment Builder',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="grading-configuration" 
              options={{ 
                title: 'Grading Configuration',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="rubrics" 
              options={{ 
                title: 'Rubrics',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="upload-excel" 
              options={{ 
                title: 'Upload Excel Data',
                headerShown: true,
              }} 
            />
            
            {/* Attendance & Progress */}
            <Stack.Screen 
              name="attendance" 
              options={{ 
                title: 'Attendance',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="attendance-report" 
              options={{ 
                title: 'Attendance Report',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="progress-tracking" 
              options={{ 
                title: 'Progress Tracking',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="intervention-plans" 
              options={{ 
                title: 'Intervention Plans',
                headerShown: true,
              }} 
            />
            
            {/* Student Management */}
            <Stack.Screen 
              name="manage-users" 
              options={{ 
                title: 'Manage Users',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="create-user" 
              options={{ 
                title: 'Create User',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="user-details" 
              options={{ 
                title: 'User Details',
                headerShown: true,
              }} 
            />
            
            {/* Communication */}
            <Stack.Screen 
              name="messages" 
              options={{ 
                title: 'Messages',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="group-messaging" 
              options={{ 
                title: 'Group Messaging',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="parent-communication" 
              options={{ 
                title: 'Parent Communication',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="discussion-forum" 
              options={{ 
                title: 'Discussion Forum',
                headerShown: true,
              }} 
            />
            
            {/* Schedule & Assignments */}
            <Stack.Screen 
              name="assignments" 
              options={{ 
                title: 'Assignments',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="schedule" 
              options={{ 
                title: 'Schedule',
                headerShown: true,
              }} 
            />
            
            {/* Professional Development */}
            <Stack.Screen 
              name="professional-dev" 
              options={{ 
                title: 'Professional Development',
                headerShown: true,
              }} 
            />
            
            {/* Settings & Configuration */}
            <Stack.Screen 
              name="settings" 
              options={{ 
                title: 'Settings',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="notification-settings" 
              options={{ 
                title: 'Notification Settings',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="accessibility-settings" 
              options={{ 
                title: 'Accessibility Settings',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="offline-mode" 
              options={{ 
                title: 'Offline Mode',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="offline-settings" 
              options={{ 
                title: 'Offline Settings',
                headerShown: true,
              }} 
            />
            
            {/* Quick Actions & Video */}
            <Stack.Screen 
              name="quick-actions" 
              options={{ 
                title: 'Quick Actions',
                headerShown: true,
              }} 
            />
            <Stack.Screen 
              name="video-conference" 
              options={{ 
                title: 'Video Conference',
                headerShown: true,
              }} 
            />
          </Stack>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  menuButton: {
    padding: 8,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  logoutButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 280,
    backgroundColor: COLORS.white,
    borderRightWidth: 1,
    borderRightColor: COLORS.gray200,
  },
  sidebarMobile: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: '80%',
    zIndex: 1000,
    elevation: 5,
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  sidebarTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  sidebarScroll: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  menuItemText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
  },
  pageContent: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  pageContentMobile: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999,
  },
});