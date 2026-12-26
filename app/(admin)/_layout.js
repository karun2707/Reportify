import COLORS from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { logout } = useAuth();
  const router = useRouter();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const isMobile = screenWidth < 768; // Consider devices under 768px wide as mobile
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home-outline', route: '/(admin)/dashboard' },
    { id: 'analytics', label: 'Analytics', icon: 'analytics-outline', route: '/(admin)/analytics' },
    { id: 'reports', label: 'Reports', icon: 'document-text-outline', route: '/(admin)/reports' },
    { id: 'courses', label: 'Courses', icon: 'book-outline', route: '/(admin)/courses' },
    { id: 'users', label: 'User Management', icon: 'people-outline', route: '/(admin)/user-management' },
    { id: 'activity', label: 'User Activity', icon: 'pulse-outline', route: '/(admin)/user-activity' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications-outline', route: '/(admin)/notifications' },
    { id: 'system-monitor', label: 'System Monitor', icon: 'desktop-outline', route: '/(admin)/system-monitor' },
    { id: 'audit-logs', label: 'Audit Logs', icon: 'clipboard-outline', route: '/(admin)/audit-logs' },
    { id: 'backup-restore', label: 'Backup & Restore', icon: 'save-outline', route: '/(admin)/backup-restore' },
    { id: 'settings', label: 'System Settings', icon: 'settings-outline', route: '/(admin)/settings' },
    { id: 'config', label: 'System Config', icon: 'construct-outline', route: '/(admin)/system-configuration' },
    { id: 'security', label: 'Security', icon: 'shield-outline', route: '/(admin)/security-settings' },
    { id: 'api-integration', label: 'API Integration', icon: 'cloud-outline', route: '/(admin)/api-integration' },
    { id: 'data-import', label: 'Data Import', icon: 'download-outline', route: '/(admin)/data-import' },
    { id: 'logout', label: 'Logout', icon: 'log-out-outline', route: null }, // Special logout item
  ];

  const handleLogout = () => {
    logout(); // Call the logout function from AuthContext
    router.replace('/'); // Redirect to home page after logout
  };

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
        
        <Text style={styles.topBarTitle}>Admin Portal</Text>
        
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
            {/* Core Admin Screens */}
            <Stack.Screen name="dashboard" />
            <Stack.Screen name="analytics" />
            <Stack.Screen name="reports" />
            <Stack.Screen name="courses" />
            <Stack.Screen name="user-management" />
            <Stack.Screen name="manage-users" />
            <Stack.Screen name="create-user" />
            <Stack.Screen name="edit-user" />
            
            {/* System Monitoring */}
            <Stack.Screen name="user-activity" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="system-monitor" />
            <Stack.Screen name="audit-logs" />
            
            {/* Data Management */}
            <Stack.Screen name="backup-restore" />
            <Stack.Screen name="data-import" />
            <Stack.Screen name="migration-tools" />
            <Stack.Screen name="third-party-sync" />
            
            {/* Configuration */}
            <Stack.Screen name="settings" />
            <Stack.Screen name="system-configuration" />
            <Stack.Screen name="security-settings" />
            <Stack.Screen name="api-integration" />
            
            {/* Analytics & Reports */}
            <Stack.Screen name="enrollment-analytics" />
            <Stack.Screen name="financial-reports" />
            <Stack.Screen name="institution-analytics" />
            
            {/* Communication & Support */}
            <Stack.Screen name="discussion-forum" />
            <Stack.Screen name="help" />
            
            {/* Offline & Video */}
            <Stack.Screen name="offline-mode" />
            <Stack.Screen name="video-conference" />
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