import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const AttendanceReport = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [showDailyReportModal, setShowDailyReportModal] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [currentClass, setCurrentClass] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState('daily');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for classes, students, and attendance records
  useEffect(() => {
    const mockClasses = [
      {
        id: '1',
        name: 'Algebra II',
        subject: 'Mathematics',
        gradeLevel: '10th Grade',
        period: 'Period 2',
        room: 'Room 205',
        enrollment: 24,
        maxEnrollment: 30,
        teacher: 'John Smith',
        schedule: 'Mon/Wed/Fri 9:00-10:15 AM',
        term: 'Fall 2024'
      },
      {
        id: '2',
        name: 'Biology',
        subject: 'Science',
        gradeLevel: '11th Grade',
        period: 'Period 4',
        room: 'Lab 102',
        enrollment: 28,
        maxEnrollment: 30,
        teacher: 'John Smith',
        schedule: 'Tue/Thu 11:00-12:15 PM',
        term: 'Fall 2024'
      },
      {
        id: '3',
        name: 'World History',
        subject: 'Social Studies',
        gradeLevel: '9th Grade',
        period: 'Period 3',
        room: 'Room 108',
        enrollment: 22,
        maxEnrollment: 25,
        teacher: 'John Smith',
        schedule: 'Mon/Wed/Fri 10:30-11:45 AM',
        term: 'Fall 2024'
      }
    ];

    const mockStudents = [
      {
        id: '1',
        firstName: 'Emma',
        lastName: 'Johnson',
        studentId: 'S001',
        email: 'emma.johnson@email.com',
        phone: '(555) 123-4567',
        grade: 'A',
        attendanceRate: 95,
        enrolledClasses: ['1', '2'],
        absences: 2,
        tardies: 3,
        presentDays: 19,
        totalDays: 20
      },
      {
        id: '2',
        firstName: 'Michael',
        lastName: 'Chen',
        studentId: 'S002',
        email: 'michael.chen@email.com',
        phone: '(555) 234-5678',
        grade: 'B+',
        attendanceRate: 89,
        enrolledClasses: ['1', '3'],
        absences: 4,
        tardies: 2,
        presentDays: 17,
        totalDays: 21
      },
      {
        id: '3',
        firstName: 'Sophia',
        lastName: 'Rodriguez',
        studentId: 'S003',
        email: 'sophia.rodriguez@email.com',
        phone: '(555) 345-6789',
        grade: 'A-',
        attendanceRate: 92,
        enrolledClasses: ['2', '3'],
        absences: 3,
        tardies: 1,
        presentDays: 18,
        totalDays: 20
      }
    ];

    const mockAttendanceRecords = [
      {
        id: '1',
        date: new Date(Date.now()),
        classId: '1',
        className: 'Algebra II',
        totalStudents: 24,
        present: 22,
        absent: 2,
        tardy: 1,
        note: 'Normal attendance'
      },
      {
        id: '2',
        date: new Date(Date.now() - 86400000),
        classId: '1',
        className: 'Algebra II',
        totalStudents: 24,
        present: 20,
        absent: 3,
        tardy: 1,
        note: 'Substitute teacher'
      },
      {
        id: '3',
        date: new Date(Date.now() - 172800000),
        classId: '2',
        className: 'Biology',
        totalStudents: 28,
        present: 25,
        absent: 3,
        tardy: 0,
        note: 'Normal attendance'
      }
    ];

    setClasses(mockClasses);
    setStudents(mockStudents);
    setAttendanceRecords(mockAttendanceRecords);
    setLoading(false);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const getFilteredStudents = () => {
    return students.filter(student => {
      const matchesSearch = student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           student.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           student.studentId.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  };

  const getFilteredAttendanceRecords = () => {
    return attendanceRecords.filter(record => {
      const matchesDate = record.date.toDateString() === currentDate.toDateString();
      const matchesClass = filter === 'all' || record.classId === filter;
      return matchesDate && matchesClass;
    });
  };

  const updateAttendance = (studentId, status) => {
    // In a real app, this would update the attendance record in the backend
    Alert.alert('Attendance Updated', `Attendance marked as ${status} for student`);
  };

  const exportReport = (reportType) => {
    Alert.alert('Export Report', `Exporting ${reportType} report...`);
  };

  const getAttendanceColor = (rate) => {
    if (rate >= 90) return COLORS.green600;
    if (rate >= 80) return COLORS.orange600;
    return COLORS.red600;
  };

  const AttendanceStatusIcon = ({ status }) => {
    let icon = '';
    let color = '';
    
    switch (status) {
      case 'present':
        icon = 'checkmark-circle';
        color = COLORS.green600;
        break;
      case 'absent':
        icon = 'close-circle';
        color = COLORS.red600;
        break;
      case 'tardy':
        icon = 'time';
        color = COLORS.orange600;
        break;
      case 'excused':
        icon = 'document';
        color = COLORS.blue600;
        break;
      default:
        icon = 'help-circle';
        color = COLORS.gray600;
    }
    
    return <Ionicons name={icon} size={24} color={color} />;
  };

  const StudentItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.studentItem}
      onPress={() => {
        setCurrentStudent(item);
        setShowStudentModal(true);
      }}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {item.firstName.charAt(0)}{item.lastName.charAt(0)}
        </Text>
      </View>
      
      <View style={styles.studentInfo}>
        <View style={styles.studentHeader}>
          <Text style={styles.studentName}>{item.firstName} {item.lastName}</Text>
          <Text style={styles.studentId}>{item.studentId}</Text>
        </View>
        
        <View style={styles.studentStats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Attendance</Text>
            <Text style={[styles.statValue, { color: getAttendanceColor(item.attendanceRate) }]}>
              {item.attendanceRate}%
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Absences</Text>
            <Text style={styles.statValue}>{item.absences}</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Tardies</Text>
            <Text style={styles.statValue}>{item.tardies}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.studentActions}>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => updateAttendance(item.id, 'present')}
        >
          <AttendanceStatusIcon status="present" />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => updateAttendance(item.id, 'absent')}
        >
          <AttendanceStatusIcon status="absent" />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => updateAttendance(item.id, 'tardy')}
        >
          <AttendanceStatusIcon status="tardy" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const DailyAttendanceItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.dailyAttendanceItem}
      onPress={() => {
        setCurrentClass(item);
        setShowDailyReportModal(true);
      }}
    >
      <View style={styles.dailyAttendanceHeader}>
        <Text style={styles.dailyAttendanceClass}>{item.className}</Text>
        <Text style={styles.dailyAttendanceDate}>{item.date.toLocaleDateString()}</Text>
      </View>
      
      <View style={styles.attendanceSummary}>
        <View style={styles.summaryItem}>
          <AttendanceStatusIcon status="present" />
          <Text style={styles.summaryValue}>{item.present} Present</Text>
        </View>
        
        <View style={styles.summaryItem}>
          <AttendanceStatusIcon status="absent" />
          <Text style={styles.summaryValue}>{item.absent} Absent</Text>
        </View>
        
        <View style={styles.summaryItem}>
          <AttendanceStatusIcon status="tardy" />
          <Text style={styles.summaryValue}>{item.tardy} Tardy</Text>
        </View>
      </View>
      
      <View style={styles.attendancePercentage}>
        <Text style={styles.percentageLabel}>Attendance Rate:</Text>
        <Text style={styles.percentageValue}>
          {Math.round((item.present / item.totalStudents) * 100)}%
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {activeTab === 'daily' ? 'Daily Attendance' : 'Student Attendance'}
        </Text>
        <TouchableOpacity 
          style={styles.exportButton}
          onPress={() => exportReport(activeTab === 'daily' ? 'daily' : 'student')}
        >
          <Ionicons name="share-outline" size={20} color={COLORS.white} />
          <Text style={styles.exportButtonText}>Export</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'daily' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('daily')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'daily' && styles.activeTabText
          ]}>
            Daily
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'students' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('students')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'students' && styles.activeTabText
          ]}>
            Students
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'daily' ? (
        <>
          <View style={styles.dateSelector}>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setCurrentDate(new Date(currentDate.getTime() - 86400000))}
            >
              <Ionicons name="chevron-back-outline" size={20} color={COLORS.black} />
            </TouchableOpacity>
            
            <Text style={styles.selectedDate}>
              {currentDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </Text>
            
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setCurrentDate(new Date(currentDate.getTime() + 86400000))}
            >
              <Ionicons name="chevron-forward-outline" size={20} color={COLORS.black} />
            </TouchableOpacity>
          </View>

          <View style={styles.filters}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {['all', ...classes.map(cls => cls.id)].map((clsId) => (
                <TouchableOpacity
                  key={clsId}
                  style={[
                    styles.filterButton,
                    filter === clsId && styles.activeFilterButton
                  ]}
                  onPress={() => setFilter(clsId)}
                >
                  <Text style={[
                    styles.filterText,
                    filter === clsId && styles.activeFilterText
                  ]}>
                    {clsId === 'all' ? 'All Classes' : classes.find(c => c.id === clsId)?.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <FlatList
            data={getFilteredAttendanceRecords()}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <DailyAttendanceItem item={item} />}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={styles.listContent}
          />
        </>
      ) : (
        <>
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={20} color={COLORS.gray500} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search students..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <FlatList
            data={getFilteredStudents()}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <StudentItem item={item} />}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={styles.listContent}
          />
        </>
      )}

      {/* Student Attendance Details Modal */}
      <Modal
        visible={showStudentModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStudentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {currentStudent?.firstName} {currentStudent?.lastName}
              </Text>
              <TouchableOpacity onPress={() => setShowStudentModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.studentDetails}>
                <View style={styles.avatarLarge}>
                  <Text style={styles.avatarLargeText}>
                    {currentStudent?.firstName.charAt(0)}{currentStudent?.lastName.charAt(0)}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Student ID:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.studentId}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.email}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Phone:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.phone}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Grade:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.grade}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Attendance Rate:</Text>
                  <Text style={[styles.detailValue, { color: getAttendanceColor(currentStudent?.attendanceRate) }]}>
                    {currentStudent?.attendanceRate}%
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Present Days:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.presentDays}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Absences:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.absences}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Tardies:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.tardies}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total Days:</Text>
                  <Text style={styles.detailValue}>{currentStudent?.totalDays}</Text>
                </View>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Monthly Trend</Text>
                <View style={styles.trendChart}>
                  {/* Simple bar chart representation */}
                  <View style={styles.chartRow}>
                    <Text style={styles.chartLabel}>Jan</Text>
                    <View style={styles.chartBar}>
                      <View style={[styles.chartFill, { width: '95%', backgroundColor: COLORS.green600 }]} />
                    </View>
                    <Text style={styles.chartValue}>95%</Text>
                  </View>
                  
                  <View style={styles.chartRow}>
                    <Text style={styles.chartLabel}>Feb</Text>
                    <View style={styles.chartBar}>
                      <View style={[styles.chartFill, { width: '89%', backgroundColor: COLORS.orange600 }]} />
                    </View>
                    <Text style={styles.chartValue}>89%</Text>
                  </View>
                  
                  <View style={styles.chartRow}>
                    <Text style={styles.chartLabel}>Mar</Text>
                    <View style={styles.chartBar}>
                      <View style={[styles.chartFill, { width: '92%', backgroundColor: COLORS.green600 }]} />
                    </View>
                    <Text style={styles.chartValue}>92%</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.contactButton}
                  onPress={() => Alert.alert('Contact', `Contacting ${currentStudent?.email}...`)}
                >
                  <Ionicons name="mail-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Contact</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => {
                    setShowStudentModal(false);
                    // Open edit form
                  }}
                >
                  <Ionicons name="create-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Daily Attendance Report Modal */}
      <Modal
        visible={showDailyReportModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDailyReportModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentClass?.className}</Text>
              <TouchableOpacity onPress={() => setShowDailyReportModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.dailyReportDetails}>
                <View style={styles.summaryCard}>
                  <View style={styles.summaryItem}>
                    <AttendanceStatusIcon status="present" />
                    <Text style={styles.summaryValue}>{currentClass?.present} Present</Text>
                  </View>
                  
                  <View style={styles.summaryItem}>
                    <AttendanceStatusIcon status="absent" />
                    <Text style={styles.summaryValue}>{currentClass?.absent} Absent</Text>
                  </View>
                  
                  <View style={styles.summaryItem}>
                    <AttendanceStatusIcon status="tardy" />
                    <Text style={styles.summaryValue}>{currentClass?.tardy} Tardy</Text>
                  </View>
                </View>
                
                <Text style={styles.sectionTitle}>Student Attendance</Text>
                
                <View style={styles.studentAttendanceList}>
                  {students.filter(s => s.enrolledClasses.includes(currentClass?.classId)).map((student, index) => (
                    <View key={index} style={styles.studentAttendanceItem}>
                      <Text style={styles.studentAttendanceName}>
                        {student.firstName} {student.lastName}
                      </Text>
                      
                      <View style={styles.attendanceButtons}>
                        <TouchableOpacity
                          style={[styles.attendanceButton, styles.presentButton]}
                          onPress={() => updateAttendance(student.id, 'present')}
                        >
                          <Text style={styles.buttonText}>P</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                          style={[styles.attendanceButton, styles.absentButton]}
                          onPress={() => updateAttendance(student.id, 'absent')}
                        >
                          <Text style={styles.buttonText}>A</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                          style={[styles.attendanceButton, styles.tardyButton]}
                          onPress={() => updateAttendance(student.id, 'tardy')}
                        >
                          <Text style={styles.buttonText}>T</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={() => Alert.alert('Save Report', 'Saving daily attendance report...')}
                >
                  <Ionicons name="save-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Save</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.exportButton}
                  onPress={() => exportReport('daily')}
                >
                  <Ionicons name="share-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Export</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  exportButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  tabButton: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: COLORS.blue600,
  },
  tabText: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  activeTabText: {
    color: COLORS.blue600,
    fontWeight: '500',
  },
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  dateButton: {
    padding: 8,
  },
  selectedDate: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.black,
  },
  filters: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: COLORS.blue600,
  },
  filterText: {
    color: COLORS.gray700,
    fontSize: 14,
  },
  activeFilterText: {
    color: COLORS.white,
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  searchIcon: {
    marginLeft: 12,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
  },
  listContent: {
    padding: 16,
  },
  studentItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.blue600,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  studentInfo: {
    flex: 1,
  },
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
  },
  studentId: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  studentStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.gray600,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.black,
  },
  studentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 80,
  },
  quickAction: {
    padding: 8,
  },
  dailyAttendanceItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dailyAttendanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dailyAttendanceClass: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
  },
  dailyAttendanceDate: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  attendanceSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.black,
    marginTop: 4,
  },
  attendancePercentage: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentageLabel: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  percentageValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  studentDetails: {
    padding: 16,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.blue600,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  avatarLargeText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailLabel: {
    fontWeight: '500',
    color: COLORS.black,
    width: 120,
  },
  detailValue: {
    color: COLORS.gray700,
    flex: 1,
  },
  section: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 12,
  },
  trendChart: {
    marginBottom: 16,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartLabel: {
    width: 30,
    fontSize: 12,
    color: COLORS.gray600,
  },
  chartBar: {
    flex: 1,
    height: 20,
    backgroundColor: COLORS.gray200,
    borderRadius: 10,
    overflow: 'hidden',
    marginRight: 8,
  },
  chartFill: {
    height: '100%',
    borderRadius: 10,
  },
  chartValue: {
    width: 30,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.black,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.green600,
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue600,
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue600,
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
  dailyReportDetails: {
    padding: 16,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.gray100,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  studentAttendanceList: {
    marginBottom: 16,
  },
  studentAttendanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  studentAttendanceName: {
    fontSize: 14,
    color: COLORS.black,
  },
  attendanceButtons: {
    flexDirection: 'row',
  },
  attendanceButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  presentButton: {
    backgroundColor: COLORS.green600,
  },
  absentButton: {
    backgroundColor: COLORS.red600,
  },
  tardyButton: {
    backgroundColor: COLORS.orange600,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 12,
  },
});

export default AttendanceReport;