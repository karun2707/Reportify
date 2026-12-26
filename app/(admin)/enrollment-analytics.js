import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Mock data for enrollment analytics
const mockEnrollmentData = {
  currentStats: {
    totalStudents: 12540,
    activeCourses: 456,
    newEnrollments: 234,
    dropouts: 18,
    retentionRate: 91.2,
    genderDistribution: { male: 48, female: 52 },
    ageDistribution: {
      '18-22': 65,
      '23-25': 20,
      '26-30': 10,
      '31+': 5
    },
    enrollmentByLevel: {
      undergraduate: 9200,
      graduate: 2800,
      doctoral: 540
    }
  },
  trends: [
    { month: 'Jan', enrollments: 12000, dropouts: 25, retention: 90.5 },
    { month: 'Feb', enrollments: 12100, dropouts: 22, retention: 90.8 },
    { month: 'Mar', enrollments: 12250, dropouts: 20, retention: 91.0 },
    { month: 'Apr', enrollments: 12300, dropouts: 19, retention: 91.1 },
    { month: 'May', enrollments: 12400, dropouts: 17, retention: 91.2 },
    { month: 'Jun', enrollments: 12540, dropouts: 18, retention: 91.2 }
  ],
  departments: [
    { name: 'Computer Science', students: 1200, growth: 12.5 },
    { name: 'Business', students: 1800, growth: 8.2 },
    { name: 'Engineering', students: 1500, growth: 5.7 },
    { name: 'Arts & Humanities', students: 900, growth: -2.1 },
    { name: 'Sciences', students: 1100, growth: 3.8 },
    { name: 'Health Sciences', students: 1000, growth: 15.3 }
  ],
  programs: [
    { name: 'BSc Computer Science', students: 450, capacity: 500, utilization: 90 },
    { name: 'MBA', students: 200, capacity: 250, utilization: 80 },
    { name: 'PhD Engineering', students: 80, capacity: 100, utilization: 80 },
    { name: 'BSc Business', students: 380, capacity: 400, utilization: 95 },
    { name: 'MSc Data Science', students: 150, capacity: 200, utilization: 75 }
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

const DistributionChart = ({ title, data, color }) => {
  const total = Object.values(data).reduce((sum, val) => sum + val, 0);
  
  return (
    <View style={styles.distributionChart}>
      <Text style={styles.chartTitle}>{title}</Text>
      
      {Object.entries(data).map(([label, value]) => {
        const percentage = ((value / total) * 100).toFixed(1);
        return (
          <View key={label} style={styles.distributionItem}>
            <View style={styles.distributionLabel}>
              <Text style={styles.distributionText}>{label}</Text>
              <Text style={styles.distributionValue}>{value} ({percentage}%)</Text>
            </View>
            <View style={styles.distributionBar}>
              <View 
                style={[
                  styles.distributionFill, 
                  { 
                    width: `${percentage}%`, 
                    backgroundColor: color,
                    opacity: 0.7 + (parseFloat(percentage) / 100) * 0.3
                  }
                ]} 
              />
            </View>
          </View>
        );
      })}
    </View>
  );
};

const TrendChart = ({ data, title, valueKey, color }) => {
  const maxValue = Math.max(...data.map(d => d[valueKey]));
  
  return (
    <View style={styles.trendChart}>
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
                <Text style={styles.monthLabel}>{point.month}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const DepartmentItem = ({ department, onPress }) => (
  <TouchableOpacity 
    style={styles.departmentItem}
    onPress={() => onPress(department)}
  >
    <View style={styles.departmentInfo}>
      <Text style={styles.departmentName}>{department.name}</Text>
      <Text style={styles.departmentStudents}>{department.students} students</Text>
    </View>
    
    <View style={styles.departmentMetrics}>
      <Text style={[styles.departmentGrowth, { color: department.growth >= 0 ? COLORS.success : COLORS.danger }]}>
        {department.growth >= 0 ? '+' : ''}{department.growth}%
      </Text>
    </View>
  </TouchableOpacity>
);

const ProgramItem = ({ program }) => (
  <View style={styles.programItem}>
    <View style={styles.programInfo}>
      <Text style={styles.programName}>{program.name}</Text>
      <Text style={styles.programDetails}>{program.students} / {program.capacity} students</Text>
    </View>
    
    <View style={styles.programMetrics}>
      <View style={styles.utilizationBar}>
        <View 
          style={[
            styles.utilizationFill, 
            { 
              width: `${program.utilization}%`,
              backgroundColor: program.utilization < 80 ? COLORS.success : program.utilization < 95 ? COLORS.warning : COLORS.danger
            }
          ]} 
        />
      </View>
      <Text style={styles.utilizationText}>{program.utilization}%</Text>
    </View>
  </View>
);

export default function EnrollmentAnalyticsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [enrollmentData, setEnrollmentData] = useState(mockEnrollmentData);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [showDepartmentDetail, setShowDepartmentDetail] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate data refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleDepartmentPress = (department) => {
    setSelectedDepartment(department);
    setShowDepartmentDetail(true);
  };

  const handleCloseModal = () => {
    setShowDepartmentDetail(false);
    setSelectedDepartment(null);
  };

  const renderOverview = () => (
    <View>
      <View style={styles.statsGrid}>
        <StatCard 
          title="Total Students" 
          value={enrollmentData.currentStats.totalStudents.toLocaleString()} 
          subtitle="Currently enrolled"
          icon="people"
          color={COLORS.primary}
          trend={2.3}
        />
        
        <StatCard 
          title="New Enrollments" 
          value={enrollmentData.currentStats.newEnrollments} 
          subtitle="This month"
          icon="add-circle"
          color={COLORS.success}
          trend={5.2}
        />
        
        <StatCard 
          title="Dropouts" 
          value={enrollmentData.currentStats.dropouts} 
          subtitle="This month"
          icon="remove-circle"
          color={COLORS.danger}
          trend={-12.4}
        />
        
        <StatCard 
          title="Retention Rate" 
          value={`${enrollmentData.currentStats.retentionRate}%`} 
          subtitle="Student retention"
          icon="repeat"
          color={COLORS.info}
          trend={1.2}
        />
      </View>
      
      <DistributionChart 
        title="Gender Distribution" 
        data={enrollmentData.currentStats.genderDistribution} 
        color={COLORS.secondary}
      />
      
      <DistributionChart 
        title="Age Distribution" 
        data={enrollmentData.currentStats.ageDistribution} 
        color={COLORS.warning}
      />
      
      <DistributionChart 
        title="Enrollment by Level" 
        data={enrollmentData.currentStats.enrollmentByLevel} 
        color={COLORS.success}
      />
    </View>
  );

  const renderTrends = () => (
    <View>
      <TrendChart 
        data={enrollmentData.trends} 
        title="Enrollment Growth" 
        valueKey="enrollments" 
        color={COLORS.primary}
      />
      
      <TrendChart 
        data={enrollmentData.trends} 
        title="Dropout Trends" 
        valueKey="dropouts" 
        color={COLORS.danger}
      />
      
      <TrendChart 
        data={enrollmentData.trends} 
        title="Retention Rate" 
        valueKey="retention" 
        color={COLORS.success}
      />
    </View>
  );

  const renderDepartments = () => (
    <View>
      <Text style={styles.sectionTitle}>Department Statistics</Text>
      
      {enrollmentData.departments.map((dept, index) => (
        <DepartmentItem 
          key={index}
          department={dept}
          onPress={handleDepartmentPress}
        />
      ))}
    </View>
  );

  const renderPrograms = () => (
    <View>
      <Text style={styles.sectionTitle}>Program Capacity</Text>
      
      {enrollmentData.programs.map((prog, index) => (
        <ProgramItem key={index} program={prog} />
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
        <Text style={styles.headerTitle}>Enrollment Analytics</Text>
        <Text style={styles.headerSubtitle}>Comprehensive enrollment statistics and trends</Text>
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
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'departments' && styles.activeTab]}
          onPress={() => setActiveTab('departments')}
        >
          <Ionicons 
            name="business" 
            size={20} 
            color={activeTab === 'departments' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'departments' && styles.activeTabText]}>
            Departments
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'programs' && styles.activeTab]}
          onPress={() => setActiveTab('programs')}
        >
          <Ionicons 
            name="school" 
            size={20} 
            color={activeTab === 'programs' ? COLORS.white : COLORS.gray600} 
          />
          <Text style={[styles.tabText, activeTab === 'programs' && styles.activeTabText]}>
            Programs
          </Text>
        </TouchableOpacity>
      </View>
      
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'trends' && renderTrends()}
      {activeTab === 'departments' && renderDepartments()}
      {activeTab === 'programs' && renderPrograms()}
      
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
        visible={showDepartmentDetail}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleCloseModal} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={COLORS.gray700} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedDepartment?.name}</Text>
            <Text style={styles.modalSubtitle}>Department Details</Text>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.detailCard}>
              <Text style={styles.detailCardTitle}>Department Statistics</Text>
              
              <View style={styles.summaryMetrics}>
                <View style={styles.summaryMetric}>
                  <Text style={styles.summaryLabel}>Total Students</Text>
                  <Text style={styles.summaryValue}>{selectedDepartment?.students?.toLocaleString()}</Text>
                </View>
                
                <View style={styles.summaryMetric}>
                  <Text style={styles.summaryLabel}>Growth Rate</Text>
                  <Text style={[
                    styles.summaryValue, 
                    { color: selectedDepartment?.growth >= 0 ? COLORS.success : COLORS.danger }
                  ]}>
                    {selectedDepartment?.growth >= 0 ? '+' : ''}{selectedDepartment?.growth}%
                  </Text>
                </View>
              </View>
            </View>
            
            <View style={styles.detailCard}>
              <Text style={styles.detailCardTitle}>Student Demographics</Text>
              
              <View style={styles.demographicItem}>
                <Text style={styles.demographicLabel}>Male</Text>
                <Text style={styles.demographicValue}>48%</Text>
              </View>
              
              <View style={styles.demographicItem}>
                <Text style={styles.demographicLabel}>Female</Text>
                <Text style={styles.demographicValue}>52%</Text>
              </View>
              
              <View style={styles.demographicItem}>
                <Text style={styles.demographicLabel}>Age 18-22</Text>
                <Text style={styles.demographicValue}>65%</Text>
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
  distributionChart: {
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
  distributionItem: {
    marginBottom: 12,
  },
  distributionLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  distributionText: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  distributionValue: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  distributionBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  distributionFill: {
    height: '100%',
    borderRadius: 4,
  },
  trendChart: {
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
  monthLabel: {
    fontSize: 10,
    color: COLORS.gray600,
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    margin: 15,
  },
  departmentItem: {
    backgroundColor: COLORS.white,
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  departmentInfo: {},
  departmentName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  departmentStudents: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  departmentMetrics: {},
  departmentGrowth: {
    fontSize: 14,
    fontWeight: '600',
  },
  programItem: {
    backgroundColor: COLORS.white,
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  programInfo: {},
  programName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  programDetails: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  programMetrics: {
    alignItems: 'flex-end',
  },
  utilizationBar: {
    width: 80,
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  utilizationFill: {
    height: '100%',
    borderRadius: 4,
  },
  utilizationText: {
    fontSize: 12,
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
    marginBottom: 10,
  },
  summaryMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  demographicItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  demographicLabel: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  demographicValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
  },
});