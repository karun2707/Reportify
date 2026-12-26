import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Mock data for personal insights
const mockPersonalInsights = {
  learningStats: {
    totalHours: 127,
    coursesCompleted: 3,
    assignmentsSubmitted: 28,
    averageGrade: 87.5,
    studyStreak: 15,
    attendanceRate: 94.2
  },
  performanceTrends: [
    { week: 'W1', hours: 15, grade: 85, assignments: 4 },
    { week: 'W2', hours: 18, grade: 87, assignments: 5 },
    { week: 'W3', hours: 12, grade: 82, assignments: 3 },
    { week: 'W4', hours: 20, grade: 89, assignments: 6 },
    { week: 'W5', hours: 16, grade: 86, assignments: 4 },
    { week: 'W6', hours: 22, grade: 91, assignments: 5 },
    { week: 'W7', hours: 24, grade: 92, assignments: 6 }
  ],
  subjects: [
    { name: 'Mathematics', hours: 45, grade: 92, improvement: 8.5 },
    { name: 'Physics', hours: 38, grade: 85, improvement: 5.2 },
    { name: 'Chemistry', hours: 28, grade: 78, improvement: -2.1 },
    { name: 'English', hours: 16, grade: 95, improvement: 12.3 }
  ],
  goals: [
    { id: 1, title: 'Complete Calculus Assignment', completed: true, deadline: '2024-03-15' },
    { id: 2, title: 'Study for Physics Midterm', completed: false, deadline: '2024-03-20' },
    { id: 3, title: 'Submit Research Paper', completed: false, deadline: '2024-03-25' },
    { id: 4, title: 'Improve Chemistry Grade', completed: false, deadline: '2024-04-01' }
  ],
  recommendations: [
    { id: 1, title: 'Increase study time for Chemistry', priority: 'high', impact: 'immediate' },
    { id: 2, title: 'Review Physics concepts weekly', priority: 'medium', impact: 'short-term' },
    { id: 3, title: 'Join Mathematics study group', priority: 'low', impact: 'long-term' }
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

const InsightCard = ({ title, value, subtitle, icon, color, trend }) => (
  <View style={styles.insightCard}>
    <View style={[styles.insightIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <View style={styles.insightContent}>
      <Text style={styles.insightLabel}>{title}</Text>
      <Text style={styles.insightValue}>{value}</Text>
      <Text style={styles.insightSubtitle}>{subtitle}</Text>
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

const SubjectProgress = ({ subject }) => (
  <View style={styles.subjectItem}>
    <View style={styles.subjectInfo}>
      <Text style={styles.subjectName}>{subject.name}</Text>
      <Text style={styles.subjectHours}>{subject.hours}h studied</Text>
    </View>
    
    <View style={styles.subjectMetrics}>
      <View style={styles.gradeCircle}>
        <Text style={styles.gradeText}>{subject.grade}</Text>
      </View>
      <Text style={[styles.improvementText, { color: subject.improvement >= 0 ? COLORS.success : COLORS.danger }]}>
        {subject.improvement >= 0 ? '+' : ''}{subject.improvement}%
      </Text>
    </View>
  </View>
);

const GoalItem = ({ goal, onPress }) => (
  <TouchableOpacity 
    style={[styles.goalItem, goal.completed && styles.goalItemCompleted]}
    onPress={() => onPress(goal)}
  >
    <View style={styles.goalCheckbox}>
      {goal.completed ? (
        <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
      ) : (
        <Ionicons name="ellipse-outline" size={20} color={COLORS.gray400} />
      )}
    </View>
    
    <View style={styles.goalContent}>
      <Text style={[styles.goalTitle, goal.completed && styles.goalTitleCompleted]}>
        {goal.title}
      </Text>
      <Text style={styles.goalDeadline}>Due: {new Date(goal.deadline).toLocaleDateString()}</Text>
    </View>
    
    <Ionicons 
      name={goal.completed ? "checkmark-done" : "arrow-forward"} 
      size={16} 
      color={goal.completed ? COLORS.success : COLORS.gray600} 
    />
  </TouchableOpacity>
);

const RecommendationItem = ({ recommendation }) => {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return COLORS.danger;
      case 'medium': return COLORS.warning;
      case 'low': return COLORS.success;
      default: return COLORS.gray600;
    }
  };

  return (
    <View style={styles.recommendationItem}>
      <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(recommendation.priority) + '20' }]}>
        <Text style={[styles.priorityText, { color: getPriorityColor(recommendation.priority) }]}>
          {recommendation.priority.toUpperCase()}
        </Text>
      </View>
      
      <View style={styles.recommendationContent}>
        <Text style={styles.recommendationTitle}>{recommendation.title}</Text>
        <Text style={styles.recommendationImpact}>{recommendation.impact} impact</Text>
      </View>
      
      <TouchableOpacity style={styles.recommendationAction}>
        <Ionicons name="add-circle" size={20} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
};

const PerformanceChart = ({ data, title, valueKey, color }) => {
  const maxValue = Math.max(...data.map(d => d[valueKey]));
  
  return (
    <View style={styles.performanceChart}>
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

export default function PersonalInsightsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [insights, setInsights] = useState(mockPersonalInsights);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [showGoalDetail, setShowGoalDetail] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate data refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleGoalPress = (goal) => {
    setSelectedGoal(goal);
    setShowGoalDetail(true);
  };

  const handleCloseModal = () => {
    setShowGoalDetail(false);
    setSelectedGoal(null);
  };

  const toggleGoalCompletion = (goalId) => {
    setInsights(prev => ({
      ...prev,
      goals: prev.goals.map(goal => 
        goal.id === goalId ? { ...goal, completed: !goal.completed } : goal
      )
    }));
  };

  const renderOverview = () => (
    <View>
      <View style={styles.statsGrid}>
        <InsightCard 
          title="Study Hours" 
          value={insights.learningStats.totalHours} 
          subtitle="This month"
          icon="time"
          color={COLORS.primary}
          trend={12.5}
        />
        
        <InsightCard 
          title="Courses Completed" 
          value={insights.learningStats.coursesCompleted} 
          subtitle="This semester"
          icon="book"
          color={COLORS.success}
          trend={0}
        />
        
        <InsightCard 
          title="Avg. Grade" 
          value={`${insights.learningStats.averageGrade}%`} 
          subtitle="Current performance"
          icon="star"
          color={COLORS.warning}
          trend={3.2}
        />
        
        <InsightCard 
          title="Study Streak" 
          value={insights.learningStats.studyStreak} 
          subtitle="Days in a row"
          icon="flame"
          color={COLORS.info}
          trend={5.0}
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subject Performance</Text>
        
        {insights.subjects.map((subject, index) => (
          <SubjectProgress key={index} subject={subject} />
        ))}
      </View>
    </View>
  );

  const renderPerformance = () => (
    <View>
      <PerformanceChart 
        data={insights.performanceTrends} 
        title="Weekly Study Hours" 
        valueKey="hours" 
        color={COLORS.primary}
      />
      
      <PerformanceChart 
        data={insights.performanceTrends} 
        title="Grade Trends" 
        valueKey="grade" 
        color={COLORS.success}
      />
      
      <PerformanceChart 
        data={insights.performanceTrends} 
        title="Assignments Completed" 
        valueKey="assignments" 
        color={COLORS.warning}
      />
    </View>
  );

  const renderGoals = () => (
    <View>
      <Text style={styles.sectionTitle}>Learning Goals</Text>
      
      {insights.goals.map((goal) => (
        <GoalItem 
          key={goal.id}
          goal={goal}
          onPress={toggleGoalCompletion}
        />
      ))}
    </View>
  );

  const renderRecommendations = () => (
    <View>
      <Text style={styles.sectionTitle}>AI Recommendations</Text>
      
      {insights.recommendations.map((rec, index) => (
        <RecommendationItem key={index} recommendation={rec} />
      ))}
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
        <Text style={styles.headerTitle}>Personal Insights</Text>
        <Text style={styles.headerSubtitle}>Your learning analytics and recommendations</Text>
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
          style={[styles.tab, activeTab === 'performance' && styles.activeTab]}
          onPress={() => setActiveTab('performance')}
        >
          <Ionicons 
            name="trending-up" 
            size={20} 
            color={activeTab === 'performance' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'performance' && styles.activeTabText]}>
            Performance
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'goals' && styles.activeTab]}
          onPress={() => setActiveTab('goals')}
        >
          <Ionicons 
            name="checkbox" 
            size={20} 
            color={activeTab === 'goals' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'goals' && styles.activeTabText]}>
            Goals
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'recommendations' && styles.activeTab]}
          onPress={() => setActiveTab('recommendations')}
        >
          <Ionicons 
            name="bulb" 
            size={20} 
            color={activeTab === 'recommendations' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'recommendations' && styles.activeTabText]}>
            AI Insights
          </Text>
        </TouchableOpacity>
      </View>
      
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'performance' && renderPerformance()}
      {activeTab === 'goals' && renderGoals()}
      {activeTab === 'recommendations' && renderRecommendations()}
      
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="download" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Export Report</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share" size={20} color={COLORS.white} />
          <Text style={styles.actionButtonText}>Share Progress</Text>
        </TouchableOpacity>
      </View>
      
      <Modal
        visible={showGoalDetail}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleCloseModal} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={COLORS.gray700} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Goal Details</Text>
            <Text style={styles.modalSubtitle}>{selectedGoal?.title}</Text>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.detailCard}>
              <Text style={styles.detailCardTitle}>Goal Information</Text>
              
              <View style={styles.goalDetailItem}>
                <Text style={styles.goalDetailLabel}>Title</Text>
                <Text style={styles.goalDetailValue}>{selectedGoal?.title}</Text>
              </View>
              
              <View style={styles.goalDetailItem}>
                <Text style={styles.goalDetailLabel}>Status</Text>
                <Text style={[
                  styles.goalDetailValue, 
                  { color: selectedGoal?.completed ? COLORS.success : COLORS.warning }
                ]}>
                  {selectedGoal?.completed ? 'Completed' : 'In Progress'}
                </Text>
              </View>
              
              <View style={styles.goalDetailItem}>
                <Text style={styles.goalDetailLabel}>Deadline</Text>
                <Text style={styles.goalDetailValue}>
                  {selectedGoal ? new Date(selectedGoal.deadline).toLocaleDateString() : ''}
                </Text>
              </View>
            </View>
          </ScrollView>
          
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => toggleGoalCompletion(selectedGoal?.id)}
            >
              <Ionicons 
                name={selectedGoal?.completed ? "refresh" : "checkmark-done"} 
                size={20} 
                color={COLORS.white} 
              />
              <Text style={styles.actionButtonText}>
                {selectedGoal?.completed ? 'Mark Incomplete' : 'Mark Complete'}
              </Text>
            </TouchableOpacity>
          </View>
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
  insightCard: {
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
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  insightContent: {},
  insightLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 2,
  },
  insightValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  insightSubtitle: {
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
    margin: 15,
  },
  subjectItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  subjectInfo: {},
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  subjectHours: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  subjectMetrics: {
    alignItems: 'center',
  },
  gradeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  gradeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  improvementText: {
    fontSize: 12,
    fontWeight: '600',
  },
  goalItem: {
    backgroundColor: COLORS.white,
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  goalItemCompleted: {
    opacity: 0.7,
  },
  goalCheckbox: {
    marginRight: 12,
  },
  goalContent: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  goalTitleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.gray500,
  },
  goalDeadline: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  recommendationItem: {
    backgroundColor: COLORS.white,
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
  },
  recommendationImpact: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  recommendationAction: {
    marginLeft: 12,
  },
  performanceChart: {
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
  goalDetailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  goalDetailLabel: {
    fontSize: 14,
    color: COLORS.gray700,
    fontWeight: '600',
  },
  goalDetailValue: {
    fontSize: 14,
    color: COLORS.gray900,
  },
  modalActions: {
    padding: 20,
    backgroundColor: COLORS.gray50,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
});