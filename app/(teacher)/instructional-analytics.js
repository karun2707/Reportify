import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Mock data for instructional analytics
const mockInstructionalData = {
  teachingStats: {
    coursesTaught: 4,
    studentsManaged: 125,
    assignmentsGraded: 342,
    averageGrade: 85.2,
    engagementScore: 4.2,
    lessonCompletion: 96.8
  },
  coursePerformance: [
    { name: 'Advanced Mathematics', students: 35, avgGrade: 87.5, engagement: 4.3, completion: 98.2 },
    { name: 'Physics Fundamentals', students: 42, avgGrade: 82.1, engagement: 4.1, completion: 95.7 },
    { name: 'Chemistry Principles', students: 28, avgGrade: 79.8, engagement: 3.9, completion: 94.3 },
    { name: 'Research Methods', students: 20, avgGrade: 91.2, engagement: 4.5, completion: 99.1 }
  ],
  assignmentTrends: [
    { week: 'W1', submitted: 12, late: 2, averageGrade: 85 },
    { week: 'W2', submitted: 15, late: 1, averageGrade: 87 },
    { week: 'W3', submitted: 11, late: 3, averageGrade: 82 },
    { week: 'W4', submitted: 18, late: 0, averageGrade: 89 },
    { week: 'W5', submitted: 14, late: 2, averageGrade: 86 },
    { week: 'W6', submitted: 16, late: 1, averageGrade: 91 },
    { week: 'W7', submitted: 17, late: 0, averageGrade: 92 }
  ],
  studentEngagement: [
    { name: 'John Smith', course: 'Math', grade: 92, attendance: 95, participation: 4.2 },
    { name: 'Emily Johnson', course: 'Physics', grade: 85, attendance: 88, participation: 3.8 },
    { name: 'Michael Brown', course: 'Chemistry', grade: 78, attendance: 75, participation: 3.1 },
    { name: 'Sarah Davis', course: 'Research', grade: 95, attendance: 100, participation: 4.7 }
  ],
  feedback: [
    { course: 'Mathematics', rating: 4.5, comments: 23, improvement: 0.3 },
    { course: 'Physics', rating: 4.2, comments: 18, improvement: 0.1 },
    { course: 'Chemistry', rating: 3.9, comments: 15, improvement: -0.2 },
    { course: 'Research', rating: 4.7, comments: 12, improvement: 0.5 }
  ]
};

const COLORS = {
  primary: '#2196F3',
  secondary: '#FF9800',
  success: '#4CAF50',
  danger: '#F44336',
  warning: '#FFC107',
  info: '#03A9F4',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',
  white: '#FFFFFF',
  black: '#000000',
};

const StatCard = ({ title, value, subtitle, icon, color, trend }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <View style={styles.statContent}>
      <Text style={styles.statLabel}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statSubtitle}>{subtitle}</Text>
      {trend !== undefined && (
        <View style={[styles.trendBadge, { backgroundColor: trend > 0 ? COLORS.success + '20' : COLORS.danger + '20' }]}>
          <Text style={[styles.trendText, { color: trend > 0 ? COLORS.success : COLORS.danger }]}>
            {trend > 0 ? '+' : ''}{trend}%
          </Text>
        </View>
      )}
    </View>
  </View>
);

const CoursePerformanceCard = ({ course, onPress }) => (
  <TouchableOpacity 
    style={styles.courseCard}
    onPress={() => onPress(course)}
  >
    <View style={styles.courseHeader}>
      <Text style={styles.courseName}>{course.name}</Text>
      <Ionicons name="chevron-forward" size={20} color={COLORS.gray600} />
    </View>
    
    <View style={styles.courseMetrics}>
      <View style={styles.metric}>
        <Text style={styles.metricLabel}>Students</Text>
        <Text style={styles.metricValue}>{course.students}</Text>
      </View>
      
      <View style={styles.metric}>
        <Text style={styles.metricLabel}>Avg Grade</Text>
        <Text style={styles.metricValue}>{course.avgGrade}%</Text>
      </View>
      
      <View style={styles.metric}>
        <Text style={styles.metricLabel}>Engagement</Text>
        <Text style={styles.metricValue}>{course.engagement}</Text>
      </View>
      
      <View style={styles.metric}>
        <Text style={styles.metricLabel}>Completion</Text>
        <Text style={styles.metricValue}>{course.completion}%</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const EngagementChart = ({ data, title, valueKey, color }) => {
  const maxValue = Math.max(...data.map(d => d[valueKey]));
  
  return (
    <View style={styles.engagementChart}>
      <Text style={styles.chartTitle}>{title}</Text>
      
      <View style={styles.chartGrid}>
        <View style={styles.yAxisLabels}>
          <Text style={styles.yAxisLabel}>{maxValue}</Text>
          <Text style={styles.yAxisLabel}>{maxValue / 2}</Text>
          <Text style={styles.yAxisLabel}>0</Text>
        </View>
        
        <View style={styles.chartArea}>
          {data.map((point, index) => {
            const heightPercentage = (point[valueKey] / maxValue) * 100;
            return (
              <View key={index} style={styles.chartColumn}>
                <View 
                  style={[
                    styles.chartBar, 
                    { 
                      height: `${heightPercentage}%`, 
                      backgroundColor: color,
                      opacity: 0.7 + (index / data.length) * 0.3
                    }
                  ]} 
                />
                <Text style={styles.weekLabel}>{point.week}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const StudentEngagementItem = ({ student }) => (
  <View style={styles.studentItem}>
    <View style={styles.studentInfo}>
      <Text style={styles.studentName}>{student.name}</Text>
      <Text style={styles.studentCourse}>{student.course}</Text>
    </View>
    
    <View style={styles.studentMetrics}>
      <View style={styles.gradeCircle}>
        <Text style={styles.gradeText}>{student.grade}</Text>
      </View>
      <Text style={styles.attendanceText}>{student.attendance}%</Text>
      <Text style={styles.participationText}>{student.participation}</Text>
    </View>
  </View>
);

const FeedbackItem = ({ feedback }) => (
  <View style={styles.feedbackItem}>
    <View style={styles.feedbackInfo}>
      <Text style={styles.feedbackCourse}>{feedback.course}</Text>
      <Text style={styles.feedbackComments}>{feedback.comments} comments</Text>
    </View>
    
    <View style={styles.feedbackMetrics}>
      <View style={styles.ratingCircle}>
        <Text style={styles.ratingText}>{feedback.rating}</Text>
      </View>
      <Text style={[styles.improvementText, { color: feedback.improvement >= 0 ? COLORS.success : COLORS.danger }]}>
        {feedback.improvement >= 0 ? '+' : ''}{feedback.improvement}
      </Text>
    </View>
  </View>
);

export default function InstructionalAnalyticsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [instructionalData, setInstructionalData] = useState(mockInstructionalData);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCourseDetail, setShowCourseDetail] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate data refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleCoursePress = (course) => {
    setSelectedCourse(course);
    setShowCourseDetail(true);
  };

  const handleCloseModal = () => {
    setShowCourseDetail(false);
    setSelectedCourse(null);
  };

  const renderOverview = () => (
    <View>
      <View style={styles.statsGrid}>
        <StatCard 
          title="Courses Taught" 
          value={instructionalData.teachingStats.coursesTaught} 
          subtitle="Active courses"
          icon="book"
          color={COLORS.primary}
          trend={0}
        />
        
        <StatCard 
          title="Students Managed" 
          value={instructionalData.teachingStats.studentsManaged} 
          subtitle="Total students"
          icon="people"
          color={COLORS.success}
          trend={8.2}
        />
        
        <StatCard 
          title="Assignments Graded" 
          value={instructionalData.teachingStats.assignmentsGraded} 
          subtitle="This semester"
          icon="document-text"
          color={COLORS.warning}
          trend={15.3}
        />
        
        <StatCard 
          title="Avg Grade" 
          value={`${instructionalData.teachingStats.averageGrade}%`} 
          subtitle="Student performance"
          icon="star"
          color={COLORS.info}
          trend={2.1}
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Course Performance</Text>
        
        {instructionalData.coursePerformance.map((course, index) => (
          <CoursePerformanceCard 
            key={index}
            course={course}
            onPress={handleCoursePress}
          />
        ))}
      </View>
    </View>
  );

  const renderEngagement = () => (
    <View>
      <EngagementChart 
        data={instructionalData.assignmentTrends} 
        title="Assignment Submission Trends" 
        valueKey="submitted" 
        color={COLORS.primary}
      />
      
      <EngagementChart 
        data={instructionalData.assignmentTrends} 
        title="Average Assignment Grade" 
        valueKey="averageGrade" 
        color={COLORS.success}
      />
      
      <EngagementChart 
        data={instructionalData.assignmentTrends} 
        title="Late Submissions" 
        valueKey="late" 
        color={COLORS.danger}
      />
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Student Engagement</Text>
        
        {instructionalData.studentEngagement.map((student, index) => (
          <StudentEngagementItem key={index} student={student} />
        ))}
      </View>
    </View>
  );

  const renderFeedback = () => (
    <View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Course Feedback</Text>
        
        {instructionalData.feedback.map((fb, index) => (
          <FeedbackItem key={index} feedback={fb} />
        ))}
      </View>
    </View>
  );

  const renderInsights = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Teaching Insights</Text>
      
      <View style={styles.insightCard}>
        <View style={styles.insightIcon}>
          <Ionicons name="bulb" size={24} color={COLORS.warning} />
        </View>
        <View style={styles.insightContent}>
          <Text style={styles.insightTitle}>Top Performing Course</Text>
          <Text style={styles.insightDescription}>Research Methods shows highest engagement and grades</Text>
        </View>
      </View>
      
      <View style={styles.insightCard}>
        <View style={styles.insightIcon}>
          <Ionicons name="warning" size={24} color={COLORS.danger} />
        </View>
        <View style={styles.insightContent}>
          <Text style={styles.insightTitle}>Attention Needed</Text>
          <Text style={styles.insightDescription}>Chemistry Principles shows declining engagement</Text>
        </View>
      </View>
      
      <View style={styles.insightCard}>
        <View style={styles.insightIcon}>
          <Ionicons name="trending-up" size={24} color={COLORS.success} />
        </View>
        <View style={styles.insightContent}>
          <Text style={styles.insightTitle}>Improvement Trend</Text>
          <Text style={styles.insightDescription}>Overall student performance increased by 2.1%</Text>
        </View>
      </View>
    </View>
  );

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Instructional Analytics</Text>
        <Text style={styles.headerSubtitle}>Teaching effectiveness and student performance metrics</Text>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <Ionicons 
            name="home" 
            size={20} 
            color={activeTab === 'overview' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'engagement' && styles.activeTab]}
          onPress={() => setActiveTab('engagement')}
        >
          <Ionicons 
            name="people" 
            size={20} 
            color={activeTab === 'engagement' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'engagement' && styles.activeTabText]}>
            Engagement
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'feedback' && styles.activeTab]}
          onPress={() => setActiveTab('feedback')}
        >
          <Ionicons 
            name="chatbubble" 
            size={20} 
            color={activeTab === 'feedback' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'feedback' && styles.activeTabText]}>
            Feedback
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'insights' && styles.activeTab]}
          onPress={() => setActiveTab('insights')}
        >
          <Ionicons 
            name="analytics" 
            size={20} 
            color={activeTab === 'insights' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'insights' && styles.activeTabText]}>
            Insights
          </Text>
        </TouchableOpacity>
      </View>
      
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'engagement' && renderEngagement()}
      {activeTab === 'feedback' && renderFeedback()}
      {activeTab === 'insights' && renderInsights()}
      
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="download" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Export Report</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="print" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Print Summary</Text>
        </TouchableOpacity>
      </View>
      
      <Modal
        visible={showCourseDetail}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleCloseModal} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={COLORS.gray700} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedCourse?.name}</Text>
            <Text style={styles.modalSubtitle}>Course Analytics</Text>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.detailCard}>
              <Text style={styles.detailCardTitle}>Course Metrics</Text>
              
              <View style={styles.summaryMetrics}>
                <View style={styles.summaryMetric}>
                  <Text style={styles.summaryLabel}>Students</Text>
                  <Text style={styles.summaryValue}>{selectedCourse?.students}</Text>
                </View>
                
                <View style={styles.summaryMetric}>
                  <Text style={styles.summaryLabel}>Avg Grade</Text>
                  <Text style={styles.summaryValue}>{selectedCourse?.avgGrade}%</Text>
                </View>
                
                <View style={styles.summaryMetric}>
                  <Text style={styles.summaryLabel}>Engagement</Text>
                  <Text style={styles.summaryValue}>{selectedCourse?.engagement}</Text>
                </View>
                
                <View style={styles.summaryMetric}>
                  <Text style={styles.summaryLabel}>Completion</Text>
                  <Text style={styles.summaryValue}>{selectedCourse?.completion}%</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.detailCard}>
              <Text style={styles.detailCardTitle}>Recent Assignments</Text>
              
              <View style={styles.assignmentItem}>
                <Text style={styles.assignmentName}>Midterm Exam</Text>
                <Text style={styles.assignmentGrade}>87%</Text>
              </View>
              
              <View style={styles.assignmentItem}>
                <Text style={styles.assignmentName}>Homework #3</Text>
                <Text style={styles.assignmentGrade}>92%</Text>
              </View>
              
              <View style={styles.assignmentItem}>
                <Text style={styles.assignmentName}>Project Proposal</Text>
                <Text style={styles.assignmentGrade}>85%</Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray100,
  },
  header: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.gray600,
  },
  activeTabText: {
    color: COLORS.white,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    padding: 15,
  },
  statCard: {
    flex: 1,
    minWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statContent: {},
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  statSubtitle: {
    fontSize: 12,
    color: COLORS.gray500,
    marginBottom: 4,
  },
  trendBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  trendText: {
    fontSize: 10,
    fontWeight: '600',
  },
  section: {
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 15,
  },
  courseCard: {
    backgroundColor: COLORS.gray50,
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  courseMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metric: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  engagementChart: {
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gray800,
    marginBottom: 10,
  },
  chartGrid: {
    flexDirection: 'row',
  },
  yAxisLabels: {
    width: 40,
    justifyContent: 'space-between',
    marginRight: 10,
  },
  yAxisLabel: {
    fontSize: 10,
    color: COLORS.gray600,
  },
  chartArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 150,
  },
  chartColumn: {
    flex: 1,
    alignItems: 'center',
  },
  chartBar: {
    width: '60%',
    borderRadius: 2,
  },
  weekLabel: {
    fontSize: 10,
    color: COLORS.gray600,
    marginTop: 5,
  },
  studentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  studentInfo: {},
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  studentCourse: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  studentMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gradeCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  gradeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  attendanceText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginRight: 8,
  },
  participationText: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  feedbackItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  feedbackInfo: {},
  feedbackCourse: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  feedbackComments: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  feedbackMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.warning + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.warning,
  },
  improvementText: {
    fontSize: 12,
    fontWeight: '600',
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  insightDescription: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  modalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  closeButton: {
    position: 'absolute',
    right: 20,
    top: 20,
    zIndex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gray900,
    textAlign: 'center',
    marginBottom: 5,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  detailCard: {
    backgroundColor: COLORS.gray50,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  detailCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gray800,
    marginBottom: 15,
  },
  summaryMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryMetric: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  assignmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  assignmentName: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  assignmentGrade: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
  },
});