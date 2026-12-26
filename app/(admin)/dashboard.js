import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

// --- Colors matching student dashboard ---
const COLORS = {
  primary: '#374151', // Gray for teacher/admin
  accent: '#f97316', // orange-500
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  red500: '#ef4444',
  warning: '#f59e0b',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
};

const AdminDashboard = () => {
  const router = useRouter();
  const { logout, auth } = useAuth();
  const { getUserById, getUserCourses, getUserMessages, loading } = useData();
  
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [showNotifications, setShowNotifications] = useState(false);
  const [teacher, setTeacher] = useState(null);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    pendingGrades: 12,
    pendingMessages: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  
  // Mobile responsive
  const screenWidth = Dimensions.get('window').width;
  const isMobile = screenWidth < 768;

  useEffect(() => {
    const fetchData = async () => {
      if (!loading && auth.userId) {
        try {
          // Get teacher data
          const teacherData = await getUserById(auth.userId);
          setTeacher(teacherData);

          // Get teacher's courses
          const teacherCourses = await getUserCourses(auth.userId);
          setCourses(teacherCourses);

          // Calculate statistics
          const totalStudents = teacherCourses.reduce(
            (sum, course) => sum + (course.students?.length || 0),
            0
          );

          const messages = await getUserMessages(auth.userId);
          const unreadMessages = messages.filter(m => !m.read).length;

          setStats({
            totalCourses: teacherCourses.length,
            totalStudents: totalStudents,
            pendingGrades: 12, // Placeholder - calculate from performances
            pendingMessages: unreadMessages,
          });

          // Set recent activity based on messages
          const activity = [
            { id: '1', type: 'message', title: 'New student messages', course: 'All', count: unreadMessages, time: '1 day ago' },
            { id: '2', type: 'grade', title: 'Pending grade entries', course: 'All Courses', count: 12, time: '2 hours ago' },
          ];
          setRecentActivity(activity);

          // Set upcoming classes from courses
          const today = new Date();
          const upcoming = teacherCourses.slice(0, 2).map((course, index) => ({
            id: course.id,
            day: today.getDate().toString(),
            month: today.toLocaleString('default', { month: 'short' }),
            title: `${course.code} - ${course.name}`,
            time: course.schedule,
            room: course.room,
          }));
          setUpcomingClasses(upcoming);
        } catch (error) {
          console.error('Error fetching teacher data:', error);
        }
      }
    };

    fetchData();
  }, [loading, auth.userId]);

  if (loading || !teacher) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  const handleNav = (screen) => {
    setActiveTab(screen);
    if (screen === 'Courses') {
      router.push('/(admin)/courses');
    } else if (screen === 'Gradebook') {
      router.push('/(admin)/reports');
    } else if (screen === 'Analytics') {
      router.push('/(admin)/analytics');
    } else if (screen === 'Messages') {
      router.push('/(admin)/notifications');
    } else if (screen === 'Settings') {
      router.push('/(admin)/settings');
    } else if (screen === 'Dashboard') {
      router.push('/(admin)/dashboard');
    } else if (screen === 'Assignments') {
      router.push('/(admin)/reports');
    } else if (screen === 'Attendance') {
      router.push('/(admin)/reports');
    } else if (screen === 'Users') {
      router.push('/(admin)/manage-users');
    } else {
      Alert.alert('Navigation', `${screen} - Coming soon!`);
    }
  };

  const handleActivityPress = (activity) => {
    Alert.alert(
      activity.title,
      `Course: ${activity.course}\nCount: ${activity.count}\n${activity.time}`,
      [
        { text: 'Later', style: 'cancel' },
        {
          text: 'View Details',
          onPress: () => {
            if (activity.type === 'grade') {
              router.push('/(admin)/reports');
            } else if (activity.type === 'attendance') {
              router.push('/(admin)/analytics');
            } else {
              router.push('/(admin)/notifications');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* --- Custom Header --- */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <View style={styles.logoContainer}>
              <FontAwesome5 name="chalkboard-teacher" size={16} color={COLORS.white} />
            </View>
            <View>
              <Text style={styles.appName}>Reportify</Text>
              <Text style={styles.roleBadge}>Admin Portal</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.notificationIcon}
              onPress={() => setShowNotifications(true)}>
              <Ionicons name="notifications-outline" size={24} color={COLORS.gray600} />
              {stats.pendingMessages > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationCount}>{stats.pendingMessages}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/(admin)/settings')}>
              <Image source={{ uri: teacher.photo }} style={styles.avatar} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.welcomeMessage}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{teacher.name}</Text>
          <Text style={styles.departmentText}>{teacher.department} Department</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* --- Quick Stats --- */}
        <View style={styles.quickStatsGrid}>
          <TouchableOpacity style={styles.statCard} onPress={() => handleNav('Courses')}>
            <View style={styles.statContent}>
              <Text style={styles.statValue}>{stats.totalCourses}</Text>
              <Text style={styles.statLabel}>Total Courses</Text>
            </View>
            <View style={[styles.statIconContainer, { backgroundColor: COLORS.blue100 }]}>
              <Ionicons name="book-outline" size={20} color={COLORS.primary} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.statCard} onPress={() => handleNav('Analytics')}>
            <View style={styles.statContent}>
              <Text style={styles.statValue}>{stats.totalStudents}</Text>
              <Text style={styles.statLabel}>Total Students</Text>
            </View>
            <View style={[styles.statIconContainer, { backgroundColor: COLORS.green100 }]}>
              <Ionicons name="people-outline" size={20} color={COLORS.green600} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, styles.statCardSpan]}
            onPress={() => handleNav('Gradebook')}>
            <View style={styles.statContent}>
              <Text style={[styles.statValue, { color: COLORS.accent }]}>
                {stats.pendingGrades}
              </Text>
              <Text style={styles.statLabel}>Pending Grades</Text>
            </View>
            <View style={[styles.statIconContainer, { backgroundColor: COLORS.orange100 }]}>
              <Ionicons name="create-outline" size={20} color={COLORS.accent} />
            </View>
          </TouchableOpacity>
        </View>

        {/* --- Recent Activity --- */}
        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <Ionicons name="time-outline" size={20} color={COLORS.white} />
            <Text style={styles.sectionTitle}>Recent Activity</Text>
          </View>
          {recentActivity.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.activityItem}
              onPress={() => handleActivityPress(item)}>
              <View
                style={[
                  styles.activityIconContainer,
                  {
                    backgroundColor:
                      item.type === 'grade'
                        ? COLORS.green100
                        : item.type === 'attendance'
                        ? COLORS.orange100
                        : COLORS.blue100,
                  },
                ]}>
                <Ionicons
                  name={
                    item.type === 'grade'
                      ? 'checkmark-circle-outline'
                      : item.type === 'attendance'
                      ? 'alert-circle-outline'
                      : 'mail-outline'
                  }
                  size={20}
                  color={
                    item.type === 'grade'
                      ? COLORS.green600
                      : item.type === 'attendance'
                      ? COLORS.accent
                      : COLORS.primary
                  }
                />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>{item.title}</Text>
                <Text style={styles.activitySubtitle}>
                  {item.course} • {item.count} items
                </Text>
              </View>
              <Text style={styles.activityTime}>{item.time}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* --- Upcoming Classes --- */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Today's Schedule</Text>
          </View>
          {upcomingClasses.map((classItem) => (
            <View key={classItem.id} style={styles.classItem}>
              <View style={styles.classDate}>
                <Text style={styles.classDay}>{classItem.day}</Text>
                <Text style={styles.classMonth}>{classItem.month}</Text>
              </View>
              <View style={styles.classDetails}>
                <Text style={styles.classTitle}>{classItem.title}</Text>
                <View style={styles.classInfo}>
                  <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
                  <Text style={styles.classTime}>{classItem.time}</Text>
                  <Ionicons name="location-outline" size={14} color={COLORS.gray600} />
                  <Text style={styles.classRoom}>{classItem.room}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* --- Quick Access Features --- */}
        <Text style={styles.sectionTitleDark}>Quick Access</Text>
        <View style={styles.quickAccessGrid}>
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Courses')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: COLORS.blue100 }]}>
              <Ionicons name="book-outline" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.quickAccessText}>Course Roster</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Gradebook')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: COLORS.green100 }]}>
              <Ionicons name="create-outline" size={24} color={COLORS.green600} />
            </View>
            <Text style={styles.quickAccessText}>Gradebook</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Assignments')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#e0f2fe' }]}>
              <Ionicons name="document-text-outline" size={24} color="#0284c7" />
            </View>
            <Text style={styles.quickAccessText}>Assignments</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Attendance')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#fef3c7' }]}>
              <Ionicons name="checkbox-outline" size={24} color="#ca8a04" />
            </View>
            <Text style={styles.quickAccessText}>Attendance</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Analytics')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: COLORS.purple100 }]}>
              <Ionicons name="analytics-outline" size={24} color={COLORS.purple600} />
            </View>
            <Text style={styles.quickAccessText}>Analytics</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Messages')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: COLORS.orange100 }]}>
              <Ionicons name="chatbubbles-outline" size={24} color={COLORS.accent} />
            </View>
            <Text style={styles.quickAccessText}>Messages</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => router.push('/(admin)/manage-users')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#ddd6fe' }]}>
              <Ionicons name="people-outline" size={24} color="#7c3aed" />
            </View>
            <Text style={styles.quickAccessText}>Manage Users</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Settings')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: COLORS.gray200 }]}>
              <Ionicons name="settings-outline" size={24} color={COLORS.gray600} />
            </View>
            <Text style={styles.quickAccessText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* --- Notifications Modal --- */}
      <Modal
        visible={showNotifications}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNotifications(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <TouchableOpacity onPress={() => setShowNotifications(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <TouchableOpacity style={styles.notificationItem}>
                <View style={[styles.notifIconContainer, { backgroundColor: COLORS.green100 }]}>
                  <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.green600} />
                </View>
                <View style={styles.notifContent}>
                  <Text style={styles.notifTitle}>24 New Submissions</Text>
                  <Text style={styles.notifText}>CB19841 - Assignment 3</Text>
                  <Text style={styles.notifTime}>2 hours ago</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.notificationItem}>
                <View style={[styles.notifIconContainer, { backgroundColor: COLORS.orange100 }]}>
                  <Ionicons name="alert-circle-outline" size={20} color={COLORS.accent} />
                </View>
                <View style={styles.notifContent}>
                  <Text style={styles.notifTitle}>Low Attendance Alert</Text>
                  <Text style={styles.notifText}>3 students below 75%</Text>
                  <Text style={styles.notifTime}>5 hours ago</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.notificationItem}>
                <View style={[styles.notifIconContainer, { backgroundColor: COLORS.blue100 }]}>
                  <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.notifContent}>
                  <Text style={styles.notifTitle}>New Messages</Text>
                  <Text style={styles.notifText}>7 unread messages</Text>
                  <Text style={styles.notifTime}>1 day ago</Text>
                </View>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* --- Bottom Navigation - Shown on mobile --- */}
      {isMobile && (
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => handleNav('Dashboard')}>
            <Ionicons
              name="home"
              size={22}
              color={activeTab === 'Dashboard' ? COLORS.primary : COLORS.gray400}
            />
            <Text style={activeTab === 'Dashboard' ? styles.navTextActive : styles.navText}>
              Dashboard
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => handleNav('Courses')}>
            <Ionicons
              name="book-outline"
              size={22}
              color={activeTab === 'Courses' ? COLORS.primary : COLORS.gray400}
            />
            <Text style={activeTab === 'Courses' ? styles.navTextActive : styles.navText}>
              Courses
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => handleNav('Gradebook')}>
            <Ionicons
              name="create-outline"
              size={22}
              color={activeTab === 'Gradebook' ? COLORS.primary : COLORS.gray400}
            />
            <Text style={activeTab === 'Gradebook' ? styles.navTextActive : styles.navText}>
              Gradebook
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => handleNav('Analytics')}>
            <Ionicons
              name="analytics-outline"
              size={22}
              color={activeTab === 'Analytics' ? COLORS.primary : COLORS.gray400}
            />
            <Text style={activeTab === 'Analytics' ? styles.navTextActive : styles.navText}>
              Analytics
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => handleNav('Messages')}>
            <Ionicons
              name="chatbubbles-outline"
              size={22}
              color={activeTab === 'Messages' ? COLORS.primary : COLORS.gray400}
            />
            <Text style={activeTab === 'Messages' ? styles.navTextActive : styles.navText}>
              Messages
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => handleNav('Users')}>
            <Ionicons
              name="people-outline"
              size={22}
              color={activeTab === 'Users' ? COLORS.primary : COLORS.gray400}
            />
            <Text style={activeTab === 'Users' ? styles.navTextActive : styles.navText}>
              Users
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => handleNav('Settings')}>
            <Ionicons
              name="settings-outline"
              size={22}
              color={activeTab === 'Settings' ? COLORS.primary : COLORS.gray400}
            />
            <Text style={activeTab === 'Settings' ? styles.navTextActive : styles.navText}>
              Settings
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    width: 32,
    height: 32,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  roleBadge: {
    fontSize: 10,
    color: COLORS.gray600,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationIcon: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.red500,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationCount: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  welcomeMessage: {
    marginTop: 8,
  },
  welcomeText: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  departmentText: {
    fontSize: 12,
    color: COLORS.gray500,
    marginTop: 2,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80, // Increased to accommodate bottom nav on mobile
  },
  quickStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '48.5%',
    marginBottom: 12,
  },
  statCardSpan: {
    width: '100%',
  },
  statContent: {},
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 4,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activitySection: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 16,
  },
  activityItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    color: COLORS.white,
    fontWeight: '500',
    fontSize: 14,
  },
  activitySubtitle: {
    color: COLORS.white,
    fontSize: 12,
    opacity: 0.9,
    marginTop: 2,
  },
  activityTime: {
    color: COLORS.white,
    fontSize: 11,
    opacity: 0.8,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    marginBottom: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    fontWeight: '600',
    color: COLORS.gray900,
    fontSize: 16,
  },
  classItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    gap: 12,
  },
  classDate: {
    width: 48,
    alignItems: 'center',
    flexShrink: 0,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 8,
  },
  classDay: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  classMonth: {
    fontSize: 12,
    color: COLORS.white,
    textTransform: 'uppercase',
  },
  classDetails: {
    flex: 1,
  },
  classTitle: {
    fontWeight: '500',
    color: COLORS.gray900,
    fontSize: 14,
    marginBottom: 6,
  },
  classInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  classTime: {
    fontSize: 12,
    color: COLORS.gray600,
    marginRight: 12,
  },
  classRoom: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  sectionTitleDark: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginTop: 8,
    marginBottom: 16,
  },
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  quickAccessCard: {
    width: '48%', // Changed to 48% for better mobile layout
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  quickAccessIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickAccessText: {
    fontSize: 12,
    color: COLORS.gray700,
    fontWeight: '500',
    textAlign: 'center',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
  navText: {
    fontSize: 10,
    color: COLORS.gray400,
  },
  navTextActive: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: '600',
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
    maxHeight: '80%',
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
  notificationItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
    alignItems: 'flex-start',
    gap: 12,
  },
  notifIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifContent: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  notifText: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  notifTime: {
    fontSize: 12,
    color: COLORS.gray400,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.gray600,
    marginTop: 12,
  },
});

export default AdminDashboard;