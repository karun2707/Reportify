import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Mock data for institutional analytics
const mockInstitutionData = {
  enrollment: {
    totalStudents: 12540,
    activeCourses: 456,
    facultyCount: 892,
    departments: 24
  },
  performance: {
    avgGPA: 3.24,
    graduationRate: 87.5,
    retentionRate: 91.2,
    satisfactionScore: 4.2
  },
  financial: {
    budget: 125000000,
    expenses: 112500000,
    revenue: 135000000,
    fundingSources: ['Government', 'Tuition', 'Grants', 'Donations']
  },
  trends: [
    { month: 'Jan', enrollment: 12000, gpa: 3.1, satisfaction: 4.0 },
    { month: 'Feb', enrollment: 12100, gpa: 3.15, satisfaction: 4.1 },
    { month: 'Mar', enrollment: 12250, gpa: 3.2, satisfaction: 4.1 },
    { month: 'Apr', enrollment: 12300, gpa: 3.22, satisfaction: 4.15 },
    { month: 'May', enrollment: 12400, gpa: 3.23, satisfaction: 4.18 },
    { month: 'Jun', enrollment: 12540, gpa: 3.24, satisfaction: 4.2 }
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

const ChartCard = ({ title, value, subtitle, trend, icon, color }) => (
  <View style={[styles.chartCard, { borderColor: color }]}>
    <View style={styles.chartHeader}>
      <View style={styles.chartIcon}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.chartTitle}>{title}</Text>
    </View>
    
    <View style={styles.chartValueContainer}>
      <Text style={styles.chartValue}>{value}</Text>
      {trend !== undefined && (
        <View style={[styles.trendBadge, { backgroundColor: trend > 0 ? COLORS.success + '20' : COLORS.danger + '20' }]}>
          <Text style={[styles.trendText, { color: trend > 0 ? COLORS.success : COLORS.danger }]}>
            {trend > 0 ? '+' : ''}{trend}%
          </Text>
        </View>
      )}
    </View>
    
    <Text style={styles.chartSubtitle}>{subtitle}</Text>
  </View>
);

const TrendChart = ({ data, title, valueKey, color }) => {
  const maxValue = Math.max(...data.map(d => d[valueKey]));
  
  return (
    <View style={styles.trendChart}>
      <Text style={styles.trendTitle}>{title}</Text>
      
      <View style={styles.chartGrid}>
        {/* Y-axis labels */}
        <View style={styles.yAxisLabels}>
          <Text style={styles.yAxisLabel}>{maxValue.toFixed(1)}</Text>
          <Text style={styles.yAxisLabel}>{(maxValue / 2).toFixed(1)}</Text>
          <Text style={styles.yAxisLabel}>0</Text>
        </View>
        
        {/* Chart area */}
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
                <Text style={styles.monthLabel}>{point.month}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const MetricCard = ({ title, value, subtitle, icon, color }) => (
  <View style={styles.metricCard}>
    <View style={[styles.metricIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={20} color={color} />
    </View>
    <View style={styles.metricContent}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricTitle}>{title}</Text>
      <Text style={styles.metricSubtitle}>{subtitle}</Text>
    </View>
  </View>
);

export default function InstitutionAnalyticsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [institutionData, setInstitutionData] = useState(mockInstitutionData);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate data refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const renderOverview = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Institution Overview</Text>
      
      <View style={styles.metricsGrid}>
        <MetricCard 
          title="Total Students" 
          value={institutionData.enrollment.totalStudents.toLocaleString()} 
          subtitle="Current enrollment"
          icon="people"
          color={COLORS.primary}
        />
        <MetricCard 
          title="Active Courses" 
          value={institutionData.enrollment.activeCourses} 
          subtitle="Currently running"
          icon="book"
          color={COLORS.success}
        />
        <MetricCard 
          title="Faculty Members" 
          value={institutionData.enrollment.facultyCount} 
          subtitle="Full-time equivalent"
          icon="school"
          color={COLORS.info}
        />
        <MetricCard 
          title="Departments" 
          value={institutionData.enrollment.departments} 
          subtitle="Academic units"
          icon="business"
          color={COLORS.warning}
        />
      </View>
      
      <View style={styles.chartsSection}>
        <ChartCard 
          title="Average GPA" 
          value={institutionData.performance.avgGPA} 
          subtitle="Overall academic performance"
          trend={2.5}
          icon="analytics"
          color={COLORS.success}
        />
        
        <ChartCard 
          title="Graduation Rate" 
          value={`${institutionData.performance.graduationRate}%`} 
          subtitle="Students who completed their degree"
          trend={1.2}
          icon="trophy"
          color={COLORS.warning}
        />
        
        <ChartCard 
          title="Satisfaction Score" 
          value={institutionData.performance.satisfactionScore} 
          subtitle="Student satisfaction rating"
          trend={0.8}
          icon="happy"
          color={COLORS.primary}
        />
        
        <ChartCard 
          title="Retention Rate" 
          value={`${institutionData.performance.retentionRate}%`} 
          subtitle="Students returning for next term"
          trend={0.5}
          icon="repeat"
          color={COLORS.info}
        />
      </View>
    </View>
  );

  const renderFinancial = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Financial Analytics</Text>
      
      <View style={styles.financialCards}>
        <View style={styles.financialCard}>
          <Text style={styles.financialLabel}>Budget</Text>
          <Text style={[styles.financialValue, { color: COLORS.primary }]}>
            ${institutionData.financial.budget.toLocaleString()}
          </Text>
        </View>
        
        <View style={styles.financialCard}>
          <Text style={styles.financialLabel}>Expenses</Text>
          <Text style={[styles.financialValue, { color: COLORS.danger }]}>
            ${institutionData.financial.expenses.toLocaleString()}
          </Text>
        </View>
        
        <View style={styles.financialCard}>
          <Text style={styles.financialLabel}>Revenue</Text>
          <Text style={[styles.financialValue, { color: COLORS.success }]}>
            ${institutionData.financial.revenue.toLocaleString()}
          </Text>
        </View>
      </View>
      
      <View style={styles.fundingSources}>
        <Text style={styles.subsectionTitle}>Funding Sources</Text>
        {institutionData.financial.fundingSources.map((source, index) => (
          <View key={index} style={styles.fundingSource}>
            <Text style={styles.fundingSourceText}>{source}</Text>
            <View style={styles.fundingProgress}>
              <View 
                style={[
                  styles.fundingProgressBar, 
                  { 
                    width: `${25}%`, 
                    backgroundColor: COLORS.primary 
                  }
                ]} 
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderTrends = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Performance Trends</Text>
      
      <TrendChart 
        data={institutionData.trends} 
        title="Enrollment Growth" 
        valueKey="enrollment" 
        color={COLORS.primary}
      />
      
      <TrendChart 
        data={institutionData.trends} 
        title="Academic Performance" 
        valueKey="gpa" 
        color={COLORS.success}
      />
      
      <TrendChart 
        data={institutionData.trends} 
        title="Student Satisfaction" 
        valueKey="satisfaction" 
        color={COLORS.warning}
      />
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
        <Text style={styles.headerTitle}>Institution Analytics</Text>
        <Text style={styles.headerSubtitle}>Comprehensive institutional performance metrics</Text>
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
          style={[styles.tab, activeTab === 'financial' && styles.activeTab]}
          onPress={() => setActiveTab('financial')}
        >
          <Ionicons 
            name="card" 
            size={20} 
            color={activeTab === 'financial' && COLORS.white ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'financial' && styles.activeTabText]}>
            Financial
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'trends' && styles.activeTab]}
          onPress={() => setActiveTab('trends')}
        >
          <Ionicons 
            name="trending-up" 
            size={20} 
            color={activeTab === 'trends' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'trends' && styles.activeTabText]}>
            Trends
          </Text>
        </TouchableOpacity>
      </View>
      
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'financial' && renderFinancial()}
      {activeTab === 'trends' && renderTrends()}
      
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
  subsectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 15,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    minWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray50,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  metricContent: {},
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  metricTitle: {
    fontSize: 14,
    color: COLORS.gray700,
    marginTop: 2,
  },
  metricSubtitle: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  chartsSection: {
    gap: 15,
  },
  chartCard: {
    borderWidth: 2,
    borderRadius: 10,
    padding: 15,
    backgroundColor: COLORS.white,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  chartIcon: {
    marginRight: 10,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray800,
  },
  chartValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  chartValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginRight: 10,
  },
  trendBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  financialCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  financialCard: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  financialLabel: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 5,
  },
  financialValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  fundingSources: {
    marginTop: 15,
  },
  fundingSource: {
    marginBottom: 15,
  },
  fundingSourceText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray800,
    marginBottom: 5,
  },
  fundingProgress: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fundingProgressBar: {
    height: '100%',
    borderRadius: 4,
  },
  trendChart: {
    marginBottom: 20,
  },
  trendTitle: {
    fontSize: 16,
    fontWeight: '600',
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
    fontSize: 12,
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
  monthLabel: {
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
});