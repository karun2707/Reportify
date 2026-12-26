import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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
import COLORS from '../../constants/Colors';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const TeacherDashboard = () => {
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

  // Define all callbacks before the main render logic
  const handleLogout = useCallback(() => {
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
  }, [logout, router]);

  const handleNav = useCallback((screen) => {
    setActiveTab(screen);
    switch(screen) {
      case 'Dashboard':
        router.push('/(teacher)/dashboard');
        break;
      case 'Courses':
        router.push('/(teacher)/courses');
        break;
      case 'Gradebook':
        router.push('/(teacher)/gradebook');
        break;
      case 'Analytics':
        router.push('/(teacher)/analytics');
        break;
      case 'Messages':
        router.push('/(teacher)/messages');
        break;
      case 'Settings':
        router.push('/(teacher)/settings');
        break;
      case 'Assignments':
        router.push('/(teacher)/assignments');
        break;
      case 'Attendance':
        router.push('/(teacher)/attendance');
        break;
      case 'Schedule':
        router.push('/(teacher)/schedule');
        break;
      case 'Users':
        router.push('/(teacher)/manage-users');
        break;
      case 'Enhanced Analytics':
        router.push('/(teacher)/enhanced-analytics');
        break;
      case 'Performance Dashboard':
        router.push('/(teacher)/performance-dashboard');
        break;
      case 'Assessment Builder':
        router.push('/(teacher)/assessment-builder');
        break;
      case 'Class Roster':
        router.push('/(teacher)/class-roster');
        break;
      case 'Curriculum Planner':
        router.push('/(teacher)/curriculum-planner');
        break;
      case 'Discussion Forum':
        router.push('/(teacher)/discussion-forum');
        break;
      case 'Grading Configuration':
        router.push('/(teacher)/grading-configuration');
        break;
      case 'Materials':
        router.push('/(teacher)/materials');
        break;
      case 'Progress Tracking':
        router.push('/(teacher)/progress-tracking');
        break;
      case 'Rubrics':
        router.push('/(teacher)/rubrics');
        break;
      case 'Video Conference':
        router.push('/(teacher)/video-conference');
        break;
      case 'Offline Mode':
        router.push('/(teacher)/offline-mode');
        break;
      case 'Quick Actions':
        router.push('/(teacher)/quick-actions');
        break;
      case 'Accessibility Settings':
        router.push('/(teacher)/accessibility-settings');
        break;
      case 'Notification Settings':
        router.push('/(teacher)/notification-settings');
        break;
      case 'Offline Settings':
        router.push('/(teacher)/offline-settings');
        break;
      case 'Group Messaging':
        router.push('/(teacher)/group-messaging');
        break;
      case 'Upload Excel':
        router.push('/(teacher)/upload-excel');
        break;
      case 'Create Course':
        router.push('/(teacher)/create-course');
        break;
      case 'Attendance Report':
        router.push('/(teacher)/attendance-report');
        break;
      case 'Instructional Analytics':
        router.push('/(teacher)/instructional-analytics');
        break;
      case 'Intervention Plans':
        router.push('/(teacher)/intervention-plans');
        break;
      case 'Parent Communication':
        router.push('/(teacher)/parent-communication');
        break;
      case 'Professional Dev':
        router.push('/(teacher)/professional-dev');
        break;
      default:
        Alert.alert('Navigation', `${screen} - Coming soon!`);
    }
  }, [router]);

  const handleActivityPress = useCallback((activity) => {
    Alert.alert(
      activity.title,
      `Course: ${activity.course}\nCount: ${activity.count}\n${activity.time}`,
      [
        { text: 'Later', style: 'cancel' },
        {
          text: 'View Details',
          onPress: () => {
            if (activity.type === 'grade') {
              router.push('/(teacher)/gradebook');
            } else if (activity.type === 'attendance') {
              router.push('/(teacher)/analytics');
            } else {
              router.push('/(teacher)/messages');
            }
          },
        },
      ]
    );
  }, []);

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

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* --- Custom Header --- */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <Image 
              source={require('../../assets/images/icon.png')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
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
            <TouchableOpacity onPress={() => router.push('/(teacher)/settings')}>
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

        {/* --- Quick Access Features - Multiple Rows --- */}
        <Text style={styles.sectionTitleDark}>Quick Access</Text>
        <View style={styles.quickAccessGrid}>
          {/* First row */}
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
        </View>

        <View style={styles.quickAccessGrid}>
          {/* Second row */}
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
            onPress={() => handleNav('Assessment Builder')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#ddd6fe' }]}>
              <Ionicons name="create-outline" size={24} color="#7c3aed" />
            </View>
            <Text style={styles.quickAccessText}>Assessments</Text>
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
        
        <Text style={styles.sectionTitleDark}>Advanced Tools</Text>
        <View style={styles.quickAccessGrid}>
          {/* Third row */}
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Class Roster')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#fde68a' }]}>
              <Ionicons name="people-outline" size={24} color="#d97706" />
            </View>
            <Text style={styles.quickAccessText}>Class Roster</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Curriculum Planner')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#bbf7d0' }]}>
              <Ionicons name="school-outline" size={24} color="#16a34a" />
            </View>
            <Text style={styles.quickAccessText}>Curriculum</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Discussion Forum')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#bfdbfe' }]}>
              <Ionicons name="chatbox-ellipses-outline" size={24} color="#2563eb" />
            </View>
            <Text style={styles.quickAccessText}>Forum</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Grading Configuration')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#fecaca' }]}>
              <Ionicons name="options-outline" size={24} color="#dc2626" />
            </View>
            <Text style={styles.quickAccessText}>Grading</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.quickAccessGrid}>
          {/* Fourth row */}
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Materials')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#ddd6fe' }]}>
              <Ionicons name="folder-open-outline" size={24} color="#7c3aed" />
            </View>
            <Text style={styles.quickAccessText}>Materials</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Progress Tracking')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#a7f3d0' }]}>
              <Ionicons name="bar-chart-outline" size={24} color="#059669" />
            </View>
            <Text style={styles.quickAccessText}>Tracking</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Rubrics')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#fbcfe8' }]}>
              <Ionicons name="list-outline" size={24} color="#db2777" />
            </View>
            <Text style={styles.quickAccessText}>Rubrics</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAccessCard}
            onPress={() => handleNav('Video Conference')}>
            <View style={[styles.quickAccessIcon, { backgroundColor: '#ddd6fe' }]}>
              <Ionicons name="videocam-outline" size={24} color="#7c3aed" />
            </View>
            <Text style={styles.quickAccessText}>Conference</Text>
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
              Home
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
              Grades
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
          <TouchableOpacity style={styles.navItem} onPress={handleLogout}>
            <Ionicons
              name="log-out-outline"
              size={22}
              color={COLORS.red500}
            />
            <Text style={styles.navText}>Logout</Text>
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
  logoImage: {
    width: 40,
    height: 40,
    marginRight: 8,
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
    width: '23%', // Changed to 23% to fit 4 cards per row
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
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
    marginBottom: 4,
  },
  quickAccessText: {
    fontSize: 10,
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

export default TeacherDashboard;