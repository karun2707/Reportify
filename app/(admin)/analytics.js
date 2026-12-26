import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray700: '#334155',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  blue600: '#2563eb',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
  red100: '#fee2e2',
  red600: '#dc2626',
};

const AdminAnalyticsPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getAllUsers, getUserCourses, getStudentPerformances, loading } = useData();
  
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalAdmins: 0,
    totalCourses: 0,
    activeUsers: 0,
    avgGPA: 0,
    atRiskStudents: 0,
    courseCompletionRate: 0,
  });
  
  const [timeRange, setTimeRange] = useState('monthly');
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange]);

  const loadAnalyticsData = async () => {
    if (loading) return;
    
    setLoadingData(true);
    try {
      const allUsers = await getAllUsers();
      const students = allUsers.filter(user => user.role === 'student');
      const teachers = allUsers.filter(user => user.role === 'teacher');
      const admins = allUsers.filter(user => user.role === 'admin');
      
      // Calculate basic stats
      let totalCourses = 0;
      for (const teacher of teachers) {
        const courses = await getUserCourses(teacher.id);
        totalCourses += courses.length;
      }
      
      // Calculate average GPA (simplified)
      let totalGPA = 0;
      let gpaCount = 0;
      for (const student of students) {
        try {
          const gpa = await calculateStudentGPA(student.id);
          if (gpa && gpa !== 'N/A') {
            totalGPA += parseFloat(gpa);
            gpaCount++;
          }
        } catch (error) {
          console.warn(`Could not calculate GPA for student ${student.id}:`, error);
        }
      }
      
      const avgGPA = gpaCount > 0 ? totalGPA / gpaCount : 0;
      
      // Count at-risk students (simplified: GPA < 2.0)
      const atRiskStudents = students.filter(student => {
        try {
          return parseFloat(student.gpa) < 2.0;
        } catch {
          return false;
        }
      }).length;
      
      setStats({
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalAdmins: admins.length,
        totalCourses,
        activeUsers: allUsers.length, // Simplified active user count
        avgGPA: parseFloat(avgGPA.toFixed(2)),
        atRiskStudents,
        courseCompletionRate: 85, // Simplified - in a real app this would be calculated
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
      Alert.alert('Error', 'Failed to load analytics data');
    } finally {
      setLoadingData(false);
    }
  };

  const calculateStudentGPA = async (studentId) => {
    try {
      const performances = await getStudentPerformances(studentId);
      if (!performances || performances.length === 0) return 'N/A';
      
      // Simplified GPA calculation
      const totalPoints = performances.reduce((sum, perf) => {
        // Calculate average grade for this performance record
        const grades = [
          perf.cat1, perf.cat2, perf.cat3,
          perf.assignment1, perf.assignment2,
          perf.quiz1, perf.quiz2
        ].filter(g => g !== null && g !== undefined);
        
        if (grades.length === 0) return sum;
        const avg = grades.reduce((a, b) => a + b, 0) / grades.length;
        return sum + avg;
      }, 0);
      
      const avgGrade = totalPoints / performances.length;
      // Convert average grade to GPA (simplified conversion)
      if (avgGrade >= 90) return '4.0';
      if (avgGrade >= 85) return '3.7';
      if (avgGrade >= 80) return '3.3';
      if (avgGrade >= 75) return '3.0';
      if (avgGrade >= 70) return '2.7';
      if (avgGrade >= 65) return '2.3';
      if (avgGrade >= 60) return '2.0';
      if (avgGrade >= 55) return '1.7';
      if (avgGrade >= 50) return '1.3';
      if (avgGrade >= 45) return '1.0';
      return '0.0';
    } catch (error) {
      console.error('Error calculating GPA:', error);
      return 'N/A';
    }
  };

  const StatCard = ({ title, value, icon, color = COLORS.primary, onPress }) => (
    <TouchableOpacity 
      style={[styles.statCard, { borderColor: color }]}
      onPress={onPress}
    >
      <View style={styles.statHeader}>
        <Text style={styles.statTitle}>{title}</Text>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Institution Analytics',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Time Range Selector */}
        <View style={styles.timeSelector}>
          <TouchableOpacity 
            style={[styles.timeButton, timeRange === 'daily' && styles.activeTimeButton]}
            onPress={() => setTimeRange('daily')}
          >
            <Text style={[styles.timeButtonText, timeRange === 'daily' && styles.activeTimeButtonText]}>Daily</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.timeButton, timeRange === 'weekly' && styles.activeTimeButton]}
            onPress={() => setTimeRange('weekly')}
          >
            <Text style={[styles.timeButtonText, timeRange === 'weekly' && styles.activeTimeButtonText]}>Weekly</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.timeButton, timeRange === 'monthly' && styles.activeTimeButton]}
            onPress={() => setTimeRange('monthly')}
          >
            <Text style={[styles.timeButtonText, timeRange === 'monthly' && styles.activeTimeButtonText]}>Monthly</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.timeButton, timeRange === 'yearly' && styles.activeTimeButton]}
            onPress={() => setTimeRange('yearly')}
          >
            <Text style={[styles.timeButtonText, timeRange === 'yearly' && styles.activeTimeButtonText]}>Yearly</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon="people-outline"
            color={COLORS.blue600}
            onPress={() => router.push('/(admin)/manage-users')}
          />
          
          <StatCard
            title="Total Teachers"
            value={stats.totalTeachers}
            icon="briefcase-outline"
            color={COLORS.green600}
            onPress={() => router.push('/(admin)/manage-users')}
          />
          
          <StatCard
            title="Total Courses"
            value={stats.totalCourses}
            icon="book-outline"
            color={COLORS.purple600}
            onPress={() => router.push('/(admin)/courses')}
          />
          
          <StatCard
            title="Avg GPA"
            value={stats.avgGPA || 'N/A'}
            icon="school-outline"
            color={COLORS.orange100}
            onPress={() => router.push('/(admin)/reports')}
          />
          
          <StatCard
            title="At-Risk Students"
            value={stats.atRiskStudents}
            icon="warning-outline"
            color={COLORS.red600}
            onPress={() => router.push('/(admin)/reports')}
          />
          
          <StatCard
            title="Course Completion"
            value={`${stats.courseCompletionRate}%`}
            icon="checkbox-outline"
            color={COLORS.green600}
            onPress={() => router.push('/(admin)/reports')}
          />
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(admin)/reports')}
          >
            <Ionicons name="document-text-outline" size={24} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Generate Reports</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(admin)/system-monitor')}
          >
            <Ionicons name="pulse-outline" size={24} color={COLORS.white} />
            <Text style={styles.actionButtonText}>System Monitor</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(admin)/audit-logs')}
          >
            <Ionicons name="receipt-outline" size={24} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Audit Logs</Text>
          </TouchableOpacity>
        </View>

        {/* Institution Trends */}
        <Text style={styles.sectionTitle}>Institution Trends</Text>
        <View style={styles.trendsSection}>
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <Text style={styles.trendTitle}>Student Enrollment</Text>
              <Ionicons name="trending-up" size={20} color={COLORS.green600} />
            </View>
            <Text style={styles.trendValue}>+12.5%</Text>
            <Text style={styles.trendDescription}>Compared to last period</Text>
          </View>
          
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <Text style={styles.trendTitle}>Course Completion</Text>
              <Ionicons name="trending-up" size={20} color={COLORS.blue600} />
            </View>
            <Text style={styles.trendValue}>+8.2%</Text>
            <Text style={styles.trendDescription}>Compared to last period</Text>
          </View>
          
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <Text style={styles.trendTitle}>Average Performance</Text>
              <Ionicons name="trending-up" size={20} color={COLORS.orange100} />
            </View>
            <Text style={styles.trendValue}>+5.7%</Text>
            <Text style={styles.trendDescription}>Compared to last period</Text>
          </View>
        </View>

        {/* Top Performing Courses */}
        <Text style={styles.sectionTitle}>Top Performing Courses</Text>
        <View style={styles.coursesSection}>
          <View style={styles.courseCard}>
            <Text style={styles.courseCode}>CS101</Text>
            <Text style={styles.courseName}>Introduction to Computer Science</Text>
            <View style={styles.courseStats}>
              <Text style={styles.courseStat}>Avg: 85%</Text>
              <Text style={styles.courseStat}>92% completion</Text>
            </View>
          </View>
          
          <View style={styles.courseCard}>
            <Text style={styles.courseCode}>MATH201</Text>
            <Text style={styles.courseName}>Advanced Mathematics</Text>
            <View style={styles.courseStats}>
              <Text style={styles.courseStat}>Avg: 82%</Text>
              <Text style={styles.courseStat}>88% completion</Text>
            </View>
          </View>
          
          <View style={styles.courseCard}>
            <Text style={styles.courseCode}>ENG101</Text>
            <Text style={styles.courseName}>English Composition</Text>
            <View style={styles.courseStats}>
              <Text style={styles.courseStat}>Avg: 88%</Text>
              <Text style={styles.courseStat}>95% completion</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  timeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 4,
  },
  timeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    margin: 2,
  },
  activeTimeButton: {
    backgroundColor: COLORS.primary,
  },
  timeButtonText: {
    fontSize: 14,
    color: COLORS.gray600,
    fontWeight: '500',
  },
  activeTimeButtonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray600,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    minWidth: 100,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  trendsSection: {
    gap: 12,
    marginBottom: 20,
  },
  trendCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  trendTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  trendValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.green600,
    marginBottom: 4,
  },
  trendDescription: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  coursesSection: {
    gap: 12,
  },
  courseCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  courseCode: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.blue600,
    marginBottom: 4,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  courseStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  courseStat: {
    fontSize: 14,
    color: COLORS.gray600,
  },
});

export default AdminAnalyticsPage;