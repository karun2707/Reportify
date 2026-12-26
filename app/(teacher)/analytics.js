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
    View
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import pdfService from '../services/pdfService';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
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
  red100: '#fee2e2',
  red600: '#dc2626',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
};



const AnalyticsPage = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { auth } = useAuth();
  const { getUserById, getStudentPerformances, calculateStudentGPA, getUserCourses } = useData();
  
  const [selectedTab, setSelectedTab] = useState(params.studentId ? 'student' : 'overview');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [courses, setCourses] = useState([]);

  // Load student data if studentId is passed
  useEffect(() => {
    const fetchStudentData = async () => {
      if (params.studentId) {
        try {
          const student = await getUserById(params.studentId);
          if (student) {
            const performances = await getStudentPerformances(params.studentId);
            const gpa = await calculateStudentGPA(params.studentId);
            
            // Calculate average attendance
            const avgAttendance = performances.length > 0
              ? performances.reduce((sum, p) => sum + (p.attendance || 0), 0) / performances.length
              : 0;
            
            // Calculate average grade - Standardized with DataContext method
            let totalGrade = 0;
            let count = 0;
            
            performances.forEach(perf => {
              const grades = [
                perf.cat1, perf.cat2, perf.cat3,
                perf.assignment1, perf.assignment2,
                perf.quiz1, perf.quiz2
              ].filter(g => g !== null && g !== undefined);

              if (grades.length > 0) {
                const avg = grades.reduce((sum, g) => sum + g, 0) / grades.length;
                totalGrade += avg;
                count++;
              }
            });
            
            const avgGrade = count > 0 ? totalGrade / count : 0;
            
            setSelectedStudent({
              ...student,
              currentGPA: gpa,
              overallAttendance: `${Math.round(avgAttendance)}%`,
              averageGrade: `${avgGrade.toFixed(1)}%`,
              trendData: performances.map(p => {
                const grades = [p.cat1, p.cat2, p.assignment1, p.assignment2].filter(g => g !== null);
                return grades.length > 0 ? grades.reduce((s, g) => s + g, 0) / grades.length : 0;
              }),
            });
          }
        } catch (error) {
          console.error('Error fetching student data:', error);
        }
      }
    };
    fetchStudentData();
  }, [params.studentId]);

  // Load teacher's courses for overview
  useEffect(() => {
    const fetchTeacherCourses = async () => {
      if (auth.userId) {
        try {
          const teacherCourses = await getUserCourses(auth.userId);
          setCourses(teacherCourses);
        } catch (error) {
          console.error('Error fetching teacher courses:', error);
        }
      }
    };
    fetchTeacherCourses();
  }, [auth.userId]);

  const handleGeneratePDF = async () => {
    if (!selectedStudent) return;
    
    Alert.alert(
      'Generate PDF Report',
      `Generate comprehensive PDF report for ${selectedStudent.name}?

This will include:
- Performance Analytics
- SWOT Analysis
- Personalized Recommendations
- Trend Graphs`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Generate',
          onPress: async () => {
            const reportData = {
              name: selectedStudent.name,
              studentId: selectedStudent.rollNo,
              academicYear: '2024-2025',
              semester: 'Fall',
              currentGPA: selectedStudent.currentGPA,
              overallAttendance: selectedStudent.overallAttendance,
              averageGrade: selectedStudent.averageGrade,
              onTimeSubmissions: '92%',
              pendingAssignments: 2,
              activeCourses: 6,
              engagementRate: '85%',
            };
            await pdfService.generateStudentReport(reportData);
          },
        },
      ]
    );
  };

  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    setSelectedTab('student');
  };

  const renderOverview = () => {
    // Calculate overview statistics from courses
    const totalStudents = courses.reduce((sum, c) => sum + (c.students?.length || 0), 0);
    
    return (
    <>
      {/* KPI Cards */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <View style={[styles.kpiIcon, { backgroundColor: COLORS.blue100 }]}>
            <Ionicons name="school-outline" size={24} color={COLORS.primary} />
          </View>
          <Text style={styles.kpiValue}>--</Text>
          <Text style={styles.kpiLabel}>Average Grade</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={[styles.kpiIcon, { backgroundColor: COLORS.green100 }]}>
            <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.green600} />
          </View>
          <Text style={styles.kpiValue}>--</Text>
          <Text style={styles.kpiLabel}>Avg Attendance</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={[styles.kpiIcon, { backgroundColor: COLORS.purple100 }]}>
            <Ionicons name="trophy-outline" size={24} color={COLORS.purple600} />
          </View>
          <Text style={styles.kpiValue}>--</Text>
          <Text style={styles.kpiLabel}>Pass Rate</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={[styles.kpiIcon, { backgroundColor: COLORS.orange100 }]}>
            <Ionicons name="star-outline" size={24} color={COLORS.accent} />
          </View>
          <Text style={styles.kpiValue}>{courses.length}</Text>
          <Text style={styles.kpiLabel}>Total Courses</Text>
        </View>
      </View>

      {/* Course Comparison */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="bar-chart-outline" size={18} color={COLORS.primary} />
          <Text style={styles.cardTitle}>Course Performance Comparison</Text>
        </View>
        {courses.length > 0 ? courses.map((course, index) => (
          <View key={index} style={styles.courseRow}>
            <View style={styles.courseInfo}>
              <Text style={styles.courseName}>{course.code}</Text>
              <Text style={styles.courseStudents}>{course.students?.length || 0} students</Text>
            </View>
            <View style={styles.courseMetrics}>
              <View style={styles.metricBadge}>
                <Text style={styles.metricLabel}>Grade</Text>
                <Text style={[styles.metricValue, { color: COLORS.gray600 }]}>--</Text>
              </View>
              <View style={styles.metricBadge}>
                <Text style={styles.metricLabel}>Attendance</Text>
                <Text style={[styles.metricValue, { color: COLORS.gray600 }]}>--</Text>
              </View>
            </View>
          </View>
        )) : (
          <Text style={styles.emptyText}>No courses available</Text>
        )}
      </View>
    </>
    );
  };

  const renderAtRisk = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="warning-outline" size={18} color={COLORS.red600} />
        <Text style={[styles.cardTitle, { color: COLORS.red600 }]}>At-Risk Students</Text>
      </View>
      <Text style={styles.cardDescription}>
        Students with average below 75% or attendance below 80%
      </Text>
      <Text style={styles.emptyText}>Analytics calculated from gradebook data</Text>
    </View>
  );

  const renderTopPerformers = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="trophy-outline" size={18} color={COLORS.green600} />
        <Text style={[styles.cardTitle, { color: COLORS.green600 }]}>Top Performers</Text>
      </View>
      <Text style={styles.cardDescription}>
        Students with average above 90% and attendance above 95%
      </Text>
      <Text style={styles.emptyText}>Analytics calculated from gradebook data</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Student Analytics',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        {!params.studentId && (
          <>
            <TouchableOpacity
              style={[styles.tab, selectedTab === 'overview' && styles.tabActive]}
              onPress={() => setSelectedTab('overview')}>
              <Text style={[styles.tabText, selectedTab === 'overview' && styles.tabTextActive]}>
                Overview
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, selectedTab === 'atrisk' && styles.tabActive]}
              onPress={() => setSelectedTab('atrisk')}>
              <Text style={[styles.tabText, selectedTab === 'atrisk' && styles.tabTextActive]}>
                At-Risk
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, selectedTab === 'top' && styles.tabActive]}
              onPress={() => setSelectedTab('top')}>
              <Text style={[styles.tabText, selectedTab === 'top' && styles.tabTextActive]}>
                Top Performers
              </Text>
            </TouchableOpacity>
          </>
        )}
        {selectedStudent && (
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'student' && styles.tabActive]}
            onPress={() => setSelectedTab('student')}>
            <Text style={[styles.tabText, selectedTab === 'student' && styles.tabTextActive]}>
              Student Profile
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {selectedTab === 'overview' && renderOverview()}
        {selectedTab === 'atrisk' && renderAtRisk()}
        {selectedTab === 'top' && renderTopPerformers()}
        {selectedTab === 'student' && selectedStudent && (
          <View>
            {/* Student Profile Card */}
            <View style={styles.profileCard}>
              <Image source={{ uri: selectedStudent.photo }} style={styles.profilePhoto} />
              <Text style={styles.profileName}>{selectedStudent.name}</Text>
              <Text style={styles.profileRoll}>{selectedStudent.rollNo}</Text>
            </View>

            {/* Key Metrics */}
            <View style={styles.kpiGrid}>
              <View style={styles.kpiCard}>
                <View style={[styles.kpiIcon, { backgroundColor: COLORS.blue100 }]}>
                  <Ionicons name="school-outline" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.kpiValue}>{selectedStudent.currentGPA}</Text>
                <Text style={styles.kpiLabel}>Current GPA</Text>
              </View>
              <View style={styles.kpiCard}>
                <View style={[styles.kpiIcon, { backgroundColor: COLORS.green100 }]}>
                  <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.green600} />
                </View>
                <Text style={styles.kpiValue}>{selectedStudent.overallAttendance}</Text>
                <Text style={styles.kpiLabel}>Attendance</Text>
              </View>
              <View style={styles.kpiCard}>
                <View style={[styles.kpiIcon, { backgroundColor: COLORS.orange100 }]}>
                  <Ionicons name="trophy-outline" size={24} color={COLORS.accent} />
                </View>
                <Text style={styles.kpiValue}>{selectedStudent.averageGrade}</Text>
                <Text style={styles.kpiLabel}>Avg Grade</Text>
              </View>
            </View>

            {/* Performance Trend */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="trending-up-outline" size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>Performance Trend</Text>
              </View>
              <View style={styles.trendGraph}>
                {selectedStudent.trendData.map((value, index) => (
                  <View key={index} style={styles.trendBar}>
                    <Text style={styles.trendValue}>{value}</Text>
                    <View
                      style={[
                        styles.trendBarFill,
                        {
                          height: `${value}%`,
                          backgroundColor:
                            value >= 85 ? COLORS.green600 : value >= 75 ? COLORS.accent : COLORS.red600,
                        },
                      ]}
                    />
                    <Text style={styles.trendLabel}>W{index + 1}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* SWOT Analysis */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="analytics-outline" size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>SWOT Analysis</Text>
              </View>
              <View style={styles.swotGrid}>
                <View style={[styles.swotBox, { backgroundColor: COLORS.green100 }]}>
                  <Text style={styles.swotTitle}>💪 Strengths</Text>
                  <Text style={styles.swotText}>• High attendance (92%)</Text>
                  <Text style={styles.swotText}>• Strong in IT Project Management</Text>
                </View>
                <View style={[styles.swotBox, { backgroundColor: COLORS.orange100 }]}>
                  <Text style={styles.swotTitle}>⚠️ Weaknesses</Text>
                  <Text style={styles.swotText}>• Needs improvement in Services Science</Text>
                  <Text style={styles.swotText}>• Late assignment submissions</Text>
                </View>
                <View style={[styles.swotBox, { backgroundColor: COLORS.blue100 }]}>
                  <Text style={styles.swotTitle}>🎯 Opportunities</Text>
                  <Text style={styles.swotText}>• Participate in study groups</Text>
                  <Text style={styles.swotText}>• Extra tutoring available</Text>
                </View>
                <View style={[styles.swotBox, { backgroundColor: COLORS.red100 }]}>
                  <Text style={styles.swotTitle}>⚡ Threats</Text>
                  <Text style={styles.swotText}>• Risk of falling behind in Services Science</Text>
                </View>
              </View>
            </View>

            {/* Personalized Recommendations */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="bulb-outline" size={18} color={COLORS.purple600} />
                <Text style={styles.cardTitle}>Personalized Recommendations</Text>
              </View>
              <View style={styles.recommendationItem}>
                <Ionicons name="flash" size={20} color={COLORS.accent} />
                <Text style={styles.recommendationText}>
                  Focus on completing pending assignments to maintain high performance
                </Text>
              </View>
              <View style={styles.recommendationItem}>
                <Ionicons name="flash" size={20} color={COLORS.green600} />
                <Text style={styles.recommendationText}>
                  Continue excellent attendance pattern - it's contributing to your success
                </Text>
              </View>
              <View style={styles.recommendationItem}>
                <Ionicons name="flash" size={20} color={COLORS.primary} />
                <Text style={styles.recommendationText}>
                  Consider joining study groups for Services Science to improve understanding
                </Text>
              </View>
            </View>

            {/* Generate PDF Button */}
            <TouchableOpacity style={styles.pdfButton} onPress={handleGeneratePDF}>
              <Ionicons name="document-text" size={24} color={COLORS.white} />
              <Text style={styles.pdfButtonText}>Generate PDF Report</Text>
            </TouchableOpacity>
            <Text style={styles.pdfHelpText}>
              This will generate a comprehensive PDF report with all analytics and recommendations
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    paddingHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.gray600,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    alignItems: 'center',
  },
  kpiIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  kpiLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  cardDescription: {
    fontSize: 13,
    color: COLORS.gray600,
    marginBottom: 16,
    lineHeight: 18,
  },
  courseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  courseStudents: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  courseMetrics: {
    flexDirection: 'row',
    gap: 8,
  },
  metricBadge: {
    alignItems: 'center',
    minWidth: 60,
  },
  metricLabel: {
    fontSize: 10,
    color: COLORS.gray600,
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  studentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.red100,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  studentRoll: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  studentMetrics: {
    alignItems: 'flex-end',
    gap: 6,
  },
  metricPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  metricPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  topPerformerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.green100,
    borderRadius: 8,
    marginBottom: 12,
    gap: 12,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.green600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  profileName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  profileRoll: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  trendGraph: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
    paddingVertical: 20,
  },
  trendBar: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
  },
  trendValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  trendBarFill: {
    width: '100%',
    borderRadius: 4,
    minHeight: 20,
  },
  trendLabel: {
    fontSize: 11,
    color: COLORS.gray600,
    marginTop: 8,
  },
  swotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  swotBox: {
    width: '48%',
    padding: 12,
    borderRadius: 8,
    minHeight: 120,
  },
  swotTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: COLORS.gray900,
  },
  swotText: {
    fontSize: 12,
    color: COLORS.gray700,
    lineHeight: 18,
    marginBottom: 4,
  },
  recommendationItem: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    marginBottom: 12,
    gap: 12,
    alignItems: 'flex-start',
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.gray900,
    lineHeight: 20,
  },
  pdfButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  pdfButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  pdfHelpText: {
    fontSize: 13,
    color: COLORS.gray600,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 18,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.gray400,
    textAlign: 'center',
    padding: 20,
  },
});

export default AnalyticsPage;
