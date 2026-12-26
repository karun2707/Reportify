import COLORS from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, Stack, useRouter } from 'expo-router'; // Import Stack
import { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import { useAuth } from '../context/AuthContext'; // Corrected path

export default function StudentLayout() {
  const { auth, logout } = useAuth();
  const router = useRouter();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const isMobile = screenWidth < 768; // Consider devices under 768px wide as mobile

  // 1. Check if the user is logged in and has the 'student' role
  if (!auth.isLoggedIn || auth.role !== 'student') {
    // If not, redirect them to the login screen (root)
    return <Redirect href="/" />;
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home-outline', route: '/(student)/dashboard' },
    { id: 'courses', label: 'My Courses', icon: 'book-outline', route: '/(student)/courses' },
    { id: 'grades', label: 'Grades', icon: 'school-outline', route: '/(student)/grades' },
    { id: 'analytics', label: 'Analytics', icon: 'analytics-outline', route: '/(student)/analytics' },
    { id: 'attendance', label: 'Attendance', icon: 'checkbox-outline', route: '/(student)/attendance' },
    { id: 'assignments', label: 'Assignments', icon: 'create-outline', route: '/(student)/assignments' },
    { id: 'messages', label: 'Messages', icon: 'chatbubble-outline', route: '/(student)/messages' },
    { id: 'schedule', label: 'Schedule', icon: 'time-outline', route: '/(student)/schedule' },
    { id: 'resources', label: 'Resources', icon: 'document-outline', route: '/(student)/resources' },
    { id: 'enroll-course', label: 'Enroll Course', icon: 'add-circle-outline', route: '/(student)/enroll-course' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar-outline', route: '/(student)/calendar' },
    { id: 'discussion-forum', label: 'Forum', icon: 'chatbubbles-outline', route: '/(student)/discussion-forum' },
    { id: 'settings', label: 'Settings', icon: 'settings-outline', route: '/(student)/settings' },
    { id: 'logout', label: 'Logout', icon: 'log-out-outline', route: null }, // Special logout item
  ];

  const handleLogout = () => {
    logout(); // Call the logout function from AuthContext
    router.replace('/'); // Redirect to home page after logout
  };

  // 2. If they ARE a logged-in student, show the student screens using a Stack navigator
  // This Stack will provide a header bar for screens inside (student)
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
        
        <Text style={styles.topBarTitle}>Student Portal</Text>
        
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
            {/* Core Screens */}
            <Stack.Screen name="dashboard" options={{ headerShown: false }} />
            <Stack.Screen name="courses" options={{ title: 'My Courses' }} />
            <Stack.Screen name="analytics" options={{ title: 'My Analytics' }} />
            <Stack.Screen name="messages" options={{ title: 'Messages' }} />
            <Stack.Screen name="settings" options={{ title: 'Settings' }} />
            
            {/* Academic Features */}
            <Stack.Screen name="assignments" options={{ title: 'Assignments' }} />
            <Stack.Screen name="grades" options={{ title: 'Grade Book' }} />
            <Stack.Screen name="schedule" options={{ title: 'Class Schedule' }} />
            <Stack.Screen name="attendance" options={{ title: 'Attendance' }} />
            <Stack.Screen name="resources" options={{ title: 'Study Resources' }} />
            <Stack.Screen name="enroll-course" options={{ title: 'Enroll in Course' }} />
            
            {/* Student Support */}
            <Stack.Screen name="achievements" options={{ title: 'Achievements' }} />
            <Stack.Screen name="calendar" options={{ title: 'Calendar' }} />
            <Stack.Screen name="career-services" options={{ title: 'Career Services' }} />
            <Stack.Screen name="library" options={{ title: 'Library' }} />
            <Stack.Screen name="scholarship" options={{ title: 'Scholarship' }} />
            <Stack.Screen name="study-planner" options={{ title: 'Study Planner' }} />
            <Stack.Screen name="wellness" options={{ title: 'Wellness' }} />
            
            {/* Additional Features */}
            <Stack.Screen name="discussion-forum" options={{ title: 'Discussion Forum' }} />
            <Stack.Screen name="documents" options={{ title: 'Documents' }} />
            <Stack.Screen name="extracurricular" options={{ title: 'Extracurricular' }} />
            <Stack.Screen name="feedback" options={{ title: 'Feedback' }} />
            <Stack.Screen name="help" options={{ title: 'Help' }} />
            <Stack.Screen name="offline-mode" options={{ title: 'Offline Mode' }} />
            <Stack.Screen name="personal-insights" options={{ title: 'Personal Insights' }} />
            <Stack.Screen name="privacy-settings" options={{ title: 'Privacy Settings' }} />
            <Stack.Screen name="quick-actions" options={{ title: 'Quick Actions' }} />
            <Stack.Screen name="video-conference" options={{ title: 'Video Conference' }} />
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