import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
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
import pdfService from '../services/pdfService';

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

const AdminReportsPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getAllUsers, getUserCourses, getStudentPerformances, loading } = useData();
  
  const [reports, setReports] = useState([]);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [reportTypes, setReportTypes] = useState([
    { id: 'enrollment', name: 'Enrollment Report', icon: 'people-outline', description: 'Student enrollment statistics' },
    { id: 'performance', name: 'Performance Report', icon: 'analytics-outline', description: 'Academic performance analysis' },
    { id: 'attendance', name: 'Attendance Report', icon: 'checkbox-outline', description: 'Attendance tracking summary' },
    { id: 'courses', name: 'Course Report', icon: 'book-outline', description: 'Course offerings and enrollment' },
    { id: 'grades', name: 'Grade Distribution', icon: 'school-outline', description: 'Grade distribution analysis' },
    { id: 'instructor', name: 'Instructor Report', icon: 'briefcase-outline', description: 'Teacher performance metrics' },
  ]);

  // Mobile responsive
  const screenWidth = Dimensions.get('window').width;
  const isMobile = screenWidth < 768;

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    if (loading) return;
    
    setLoadingData(true);
    try {
      const allUsers = await getAllUsers();
      const students = allUsers.filter(user => user.role === 'student');
      const teachers = allUsers.filter(user => user.role === 'teacher');
      
      // Calculate report data
      const enrollmentData = {
        totalStudents: students.length,
        totalTeachers: teachers.length,
        maleStudents: students.filter(s => s.gender === 'male' || s.gender === 'M').length,
        femaleStudents: students.filter(s => s.gender === 'female' || s.gender === 'F').length,
        activeCourses: 0, // Would need to fetch courses
      };
      
      const newReports = [
        {
          id: 'enrollment_001',
          type: 'enrollment',
          title: 'Monthly Enrollment Summary',
          date: new Date().toLocaleDateString(),
          generatedBy: auth.userData?.name || 'Admin',
          data: enrollmentData,
          status: 'completed',
        },
        {
          id: 'performance_001',
          type: 'performance',
          title: 'Quarterly Performance Report',
          date: new Date().toLocaleDateString(),
          generatedBy: auth.userData?.name || 'Admin',
          data: { avgGPA: 3.2, passRate: 87, failRate: 13 },
          status: 'completed',
        },
        {
          id: 'attendance_001',
          type: 'attendance',
          title: 'Semester Attendance Summary',
          date: new Date().toLocaleDateString(),
          generatedBy: auth.userData?.name || 'Admin',
          data: { avgAttendance: 85, lowAttendance: 12 },
          status: 'completed',
        }
      ];
      
      setReports(newReports);
    } catch (error) {
      console.error('Error loading report data:', error);
      Alert.alert('Error', 'Failed to load report data');
    } finally {
      setLoadingData(false);
    }
  };

  const generateReport = async (reportType) => {
    try {
      // Simulate report generation
      Alert.alert(
        'Generate Report',
        `Generating ${reportType.name}...`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Confirm',
            onPress: async () => {
              // In a real app, this would generate and download the report
              try {
                const reportData = {
                  type: reportType.id,
                  title: reportType.name,
                  date: new Date().toLocaleDateString(),
                  generatedBy: auth.userData?.name || 'Admin',
                  institution: 'Reportify University',
                };
                
                // Generate PDF using pdfService
                await pdfService.generateReport(reportData);
                
                Alert.alert('Success', `${reportType.name} generated successfully!`);
                
                // Refresh report list
                loadReportData();
              } catch (error) {
                console.error('Error generating report:', error);
                Alert.alert('Error', 'Failed to generate report');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error in generateReport:', error);
      Alert.alert('Error', 'Failed to initiate report generation');
    }
  };

  const viewReport = (report) => {
    setSelectedReport(report);
    setShowReportModal(true);
  };

  const exportReport = async (report) => {
    try {
      // Simulate export functionality
      Alert.alert(
        'Export Report',
        `Exporting ${report.title}...`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'PDF',
            onPress: async () => {
              try {
                await pdfService.generateReport(report);
                Alert.alert('Success', 'Report exported as PDF successfully!');
              } catch (error) {
                console.error('Error exporting PDF:', error);
                Alert.alert('Error', 'Failed to export as PDF');
              }
            },
          },
          {
            text: 'CSV',
            onPress: () => {
              Alert.alert('CSV Export', 'CSV export functionality would be implemented here.');
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error in exportReport:', error);
      Alert.alert('Error', 'Failed to export report');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Reports & Analytics',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Report Types */}
        <Text style={styles.sectionTitle}>Generate New Reports</Text>
        <View style={styles.reportTypesGrid}>
          {reportTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={styles.reportTypeCard}
              onPress={() => generateReport(type)}
            >
              <View style={styles.reportTypeIcon}>
                <Ionicons name={type.icon} size={24} color={COLORS.white} />
              </View>
              <Text style={styles.reportTypeName}>{type.name}</Text>
              <Text style={styles.reportTypeDesc}>{type.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Saved Reports */}
        <Text style={styles.sectionTitle}>Recent Reports</Text>
        {reports.length > 0 ? (
          <View style={styles.savedReports}>
            {reports.map((report) => (
              <TouchableOpacity
                key={report.id}
                style={styles.savedReportCard}
                onPress={() => viewReport(report)}
              >
                <View style={styles.savedReportHeader}>
                  <Text style={styles.savedReportTitle}>{report.title}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: COLORS.green100 }]}>
                    <Text style={[styles.statusText, { color: COLORS.green600 }]}>COMPLETED</Text>
                  </View>
                </View>
                <Text style={styles.savedReportDate}>Generated: {report.date}</Text>
                <Text style={styles.savedReportAuthor}>By: {report.generatedBy}</Text>
                <View style={styles.savedReportActions}>
                  <TouchableOpacity
                    style={styles.actionButtonSmall}
                    onPress={() => viewReport(report)}
                  >
                    <Ionicons name="eye-outline" size={16} color={COLORS.white} />
                    <Text style={styles.actionButtonTextSmall}>View</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButtonSmall, { backgroundColor: COLORS.blue600 }]}
                    onPress={() => exportReport(report)}
                  >
                    <Ionicons name="download-outline" size={16} color={COLORS.white} />
                    <Text style={styles.actionButtonTextSmall}>Export</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={COLORS.gray400} />
            <Text style={styles.emptyText}>No reports generated yet</Text>
            <Text style={styles.emptySubtext}>Generate your first report to get started</Text>
          </View>
        )}

        {/* Quick Stats */}
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Ionicons name="document-text-outline" size={24} color={COLORS.blue600} />
            <Text style={styles.statValue}>{reports.length}</Text>
            <Text style={styles.statLabel}>Reports Generated</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="download-outline" size={24} color={COLORS.green600} />
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Downloads</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="share-outline" size={24} color={COLORS.orange100} />
            <Text style={styles.statValue}>8</Text>
            <Text style={styles.statLabel}>Shared</Text>
          </View>
        </View>
      </ScrollView>

      {/* Report Detail Modal */}
      {selectedReport && (
        <Modal
          visible={showReportModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowReportModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedReport.title}</Text>
                <TouchableOpacity onPress={() => setShowReportModal(false)}>
                  <Ionicons name="close" size={28} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>

              <ScrollView>
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Report Details</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Report ID:</Text>
                    <Text style={styles.infoValue}>{selectedReport.id}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Generated On:</Text>
                    <Text style={styles.infoValue}>{selectedReport.date}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Generated By:</Text>
                    <Text style={styles.infoValue}>{selectedReport.generatedBy}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Status:</Text>
                    <View style={[styles.statusBadge, { backgroundColor: COLORS.green100 }]}>
                      <Text style={[styles.statusText, { color: COLORS.green600 }]}>{selectedReport.status.toUpperCase()}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Report Data</Text>
                  {selectedReport.type === 'enrollment' && (
                    <>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Total Students:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.totalStudents || 0}</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Total Teachers:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.totalTeachers || 0}</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Male Students:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.maleStudents || 0}</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Female Students:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.femaleStudents || 0}</Text>
                      </View>
                    </>
                  )}
                  
                  {selectedReport.type === 'performance' && (
                    <>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Average GPA:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.avgGPA || 'N/A'}</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Pass Rate:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.passRate || 0}%</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Fail Rate:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.failRate || 0}%</Text>
                      </View>
                    </>
                  )}
                  
                  {selectedReport.type === 'attendance' && (
                    <>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Average Attendance:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.avgAttendance || 0}%</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Low Attendance Cases:</Text>
                        <Text style={styles.infoValue}>{selectedReport.data?.lowAttendance || 0}</Text>
                      </View>
                    </>
                  )}
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: COLORS.blue600 }]}
                    onPress={() => exportReport(selectedReport)}
                  >
                    <Ionicons name="download-outline" size={20} color={COLORS.white} />
                    <Text style={styles.actionButtonText}>Export Report</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: COLORS.green600 }]}
                    onPress={() => {
                      Alert.alert('Share Report', 'Share functionality would be implemented here.');
                    }}
                  >
                    <Ionicons name="share-outline" size={20} color={COLORS.white} />
                    <Text style={styles.actionButtonText}>Share Report</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 16,
    marginTop: 8,
  },
  reportTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  reportTypeCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
    marginBottom: 12,
  },
  reportTypeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  reportTypeName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 4,
    textAlign: 'center',
  },
  reportTypeDesc: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  savedReports: {
    marginBottom: 20,
  },
  savedReportCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  savedReportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  savedReportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    flex: 1,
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
  savedReportDate: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  savedReportAuthor: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 12,
  },
  savedReportActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButtonSmall: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flex: 1,
  },
  actionButtonTextSmall: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray600,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray400,
    marginTop: 4,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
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
  modalSection: {
    marginBottom: 20,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
    textAlign: 'right',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default AdminReportsPage;