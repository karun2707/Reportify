import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Mock data for financial reports
const mockFinancialReports = [
  {
    id: '1',
    title: 'Monthly Budget Report',
    period: 'January 2024',
    budget: 12500000,
    spent: 11250000,
    variance: 1250000,
    status: 'under-budget',
    department: 'Academics',
    date: new Date('2024-02-01'),
    details: {
      tuition: 8500000,
      government: 2500000,
      grants: 1000000,
      donations: 500000,
      expenses: {
        salaries: 7500000,
        facilities: 2000000,
        technology: 800000,
        supplies: 500000,
        utilities: 450000
      }
    }
  },
  {
    id: '2',
    title: 'Quarterly Revenue Analysis',
    period: 'Q4 2023',
    budget: 37500000,
    spent: 36875000,
    variance: 625000,
    status: 'under-budget',
    department: 'All Departments',
    date: new Date('2024-01-15'),
    details: {
      tuition: 25500000,
      government: 7500000,
      grants: 3000000,
      donations: 1500000,
      expenses: {
        salaries: 22500000,
        facilities: 6000000,
        technology: 2400000,
        supplies: 1500000,
        utilities: 1350000
      }
    }
  },
  {
    id: '3',
    title: 'Annual Financial Statement',
    period: 'FY 2023',
    budget: 150000000,
    spent: 148500000,
    variance: 1500000,
    status: 'under-budget',
    department: 'Institution',
    date: new Date('2024-02-28'),
    details: {
      tuition: 102000000,
      government: 30000000,
      grants: 12000000,
      donations: 6000000,
      expenses: {
        salaries: 90000000,
        facilities: 24000000,
        technology: 9600000,
        supplies: 6000000,
        utilities: 5400000
      }
    }
  },
  {
    id: '4',
    title: 'Department Budget Variance',
    period: 'February 2024',
    budget: 2500000,
    spent: 2650000,
    variance: -150000,
    status: 'over-budget',
    department: 'Research',
    date: new Date('2024-03-01'),
    details: {
      tuition: 0,
      government: 1500000,
      grants: 1000000,
      donations: 0,
      expenses: {
        salaries: 1500000,
        facilities: 400000,
        technology: 300000,
        supplies: 250000,
        utilities: 200000
      }
    }
  }
];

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

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const ReportCard = ({ report, onPress }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'under-budget': return COLORS.success;
      case 'over-budget': return COLORS.danger;
      case 'on-target': return COLORS.warning;
      default: return COLORS.gray600;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'under-budget': return 'Under Budget';
      case 'over-budget': return 'Over Budget';
      case 'on-target': return 'On Target';
      default: return 'N/A';
    }
  };

  return (
    <TouchableOpacity 
      style={styles.reportCard}
      onPress={() => onPress(report)}
    >
      <View style={styles.reportHeader}>
        <View>
          <Text style={styles.reportTitle}>{report.title}</Text>
          <Text style={styles.reportPeriod}>{report.period}</Text>
          <Text style={styles.reportDepartment}>{report.department}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(report.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(report.status) }]}>
            {getStatusText(report.status)}
          </Text>
        </View>
      </View>
      
      <View style={styles.reportMetrics}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Budget</Text>
          <Text style={styles.metricValue}>{formatCurrency(report.budget)}</Text>
        </View>
        
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Spent</Text>
          <Text style={styles.metricValue}>{formatCurrency(report.spent)}</Text>
        </View>
        
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Variance</Text>
          <Text style={[
            styles.metricValue, 
            { color: report.variance >= 0 ? COLORS.success : COLORS.danger }
          ]}>
            {report.variance >= 0 ? '+' : ''}{formatCurrency(Math.abs(report.variance))}
          </Text>
        </View>
      </View>
      
      <View style={styles.reportFooter}>
        <Text style={styles.reportDate}>{report.date.toLocaleDateString()}</Text>
        <Ionicons name="chevron-forward" size={20} color={COLORS.gray600} />
      </View>
    </TouchableOpacity>
  );
};

const ReportDetailModal = ({ report, visible, onClose }) => {
  if (!report) return null;

  const expenseCategories = Object.entries(report.details.expenses);
  const revenueCategories = [
    { name: 'Tuition Fees', amount: report.details.tuition },
    { name: 'Government Funding', amount: report.details.government },
    { name: 'Grants', amount: report.details.grants },
    { name: 'Donations', amount: report.details.donations }
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.gray700} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>{report.title}</Text>
          <Text style={styles.modalSubtitle}>{report.period} • {report.department}</Text>
        </View>
        
        <ScrollView style={styles.modalContent}>
          <View style={styles.detailCard}>
            <Text style={styles.detailCardTitle}>Financial Summary</Text>
            
            <View style={styles.summaryMetrics}>
              <View style={styles.summaryMetric}>
                <Text style={styles.summaryLabel}>Total Budget</Text>
                <Text style={styles.summaryValue}>{formatCurrency(report.budget)}</Text>
              </View>
              
              <View style={styles.summaryMetric}>
                <Text style={styles.summaryLabel}>Total Spent</Text>
                <Text style={styles.summaryValue}>{formatCurrency(report.spent)}</Text>
              </View>
              
              <View style={styles.summaryMetric}>
                <Text style={styles.summaryLabel}>Variance</Text>
                <Text style={[
                  styles.summaryValue, 
                  { color: report.variance >= 0 ? COLORS.success : COLORS.danger }
                ]}>
                  {report.variance >= 0 ? '+' : ''}{formatCurrency(Math.abs(report.variance))}
                </Text>
              </View>
            </View>
          </View>
          
          <View style={styles.detailCard}>
            <Text style={styles.detailCardTitle}>Revenue Sources</Text>
            
            {revenueCategories.map((revenue, index) => (
              <View key={index} style={styles.revenueItem}>
                <Text style={styles.revenueName}>{revenue.name}</Text>
                <Text style={styles.revenueAmount}>{formatCurrency(revenue.amount)}</Text>
              </View>
            ))}
          </View>
          
          <View style={styles.detailCard}>
            <Text style={styles.detailCardTitle}>Expense Categories</Text>
            
            {expenseCategories.map(([category, amount], index) => (
              <View key={index} style={styles.expenseItem}>
                <Text style={styles.expenseName}>{category.replace(/([A-Z])/g, ' $1').toUpperCase()}</Text>
                <Text style={styles.expenseAmount}>{formatCurrency(amount)}</Text>
              </View>
            ))}
          </View>
          
          <View style={styles.detailCard}>
            <Text style={styles.detailCardTitle}>Budget Utilization</Text>
            
            <View style={styles.utilizationBar}>
              <View 
                style={[
                  styles.utilizationFill,
                  { 
                    width: `${Math.min((report.spent / report.budget) * 100, 100)}%`,
                    backgroundColor: report.spent <= report.budget ? COLORS.success : COLORS.danger
                  }
                ]} 
              />
            </View>
            
            <View style={styles.utilizationInfo}>
              <Text style={styles.utilizationPercent}>
                {((report.spent / report.budget) * 100).toFixed(1)}%
              </Text>
              <Text style={styles.utilizationText}>
                {report.spent <= report.budget 
                  ? 'Within budget' 
                  : 'Over budget by ' + formatCurrency(report.spent - report.budget)}
              </Text>
            </View>
          </View>
        </ScrollView>
        
        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="download" size={20} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Export PDF</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="mail" size={20} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Email Report</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="print" size={20} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Print</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default function FinancialReportsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [reports, setReports] = useState(mockFinancialReports);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportDetail, setShowReportDetail] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate data refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleReportPress = (report) => {
    setSelectedReport(report);
    setShowReportDetail(true);
  };

  const handleCloseModal = () => {
    setShowReportDetail(false);
    setSelectedReport(null);
  };

  const getReportStats = () => {
    const totalBudget = reports.reduce((sum, report) => sum + report.budget, 0);
    const totalSpent = reports.reduce((sum, report) => sum + report.spent, 0);
    const overBudgetCount = reports.filter(r => r.variance < 0).length;
    const underBudgetCount = reports.filter(r => r.variance >= 0).length;
    
    return {
      totalBudget,
      totalSpent,
      overBudgetCount,
      underBudgetCount,
      utilization: ((totalSpent / totalBudget) * 100).toFixed(1)
    };
  };

  const stats = getReportStats();

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Financial Reports</Text>
        <Text style={styles.headerSubtitle}>Comprehensive financial analysis and reporting</Text>
      </View>
      
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Ionicons name="cash" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Total Budget</Text>
            <Text style={styles.statValue}>{formatCurrency(stats.totalBudget)}</Text>
          </View>
        </View>
        
        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Ionicons name="wallet" size={24} color={COLORS.success} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Total Spent</Text>
            <Text style={styles.statValue}>{formatCurrency(stats.totalSpent)}</Text>
          </View>
        </View>
        
        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Ionicons name="stats-chart" size={24} color={COLORS.warning} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Utilization</Text>
            <Text style={styles.statValue}>{stats.utilization}%</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.filters}>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="calendar" size={16} color={COLORS.gray600} />
          <Text style={styles.filterText}>Date Range</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="business" size={16} color={COLORS.gray600} />
          <Text style={styles.filterText}>Department</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={16} color={COLORS.gray600} />
          <Text style={styles.filterText}>Status</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.reportsSection}>
        <Text style={styles.sectionTitle}>Recent Reports</Text>
        
        {reports.map((report) => (
          <ReportCard 
            key={report.id} 
            report={report} 
            onPress={handleReportPress} 
          />
        ))}
      </View>
      
      <ReportDetailModal 
        report={selectedReport}
        visible={showReportDetail}
        onClose={handleCloseModal}
      />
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
  statsContainer: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 10,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statContent: {},
  statLabel: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  filters: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray300,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.gray700,
    marginLeft: 6,
  },
  reportsSection: {
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 15,
  },
  reportCard: {
    backgroundColor: COLORS.white,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 2,
  },
  reportPeriod: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 2,
  },
  reportDepartment: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  reportMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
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
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  reportFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  reportDate: {
    fontSize: 12,
    color: COLORS.gray600,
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
  revenueItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  revenueName: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  revenueAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.success,
  },
  expenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  expenseName: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  expenseAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.danger,
  },
  utilizationBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  utilizationFill: {
    height: '100%',
    borderRadius: 4,
  },
  utilizationInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  utilizationPercent: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.gray900,
  },
  utilizationText: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: COLORS.gray50,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
});