import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const ClassRoster = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [currentClass, setCurrentClass] = useState(null);
  const [activeTab, setActiveTab] = useState('classes');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState(null);

  // Mock data for classes and students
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
        attendance: 95,
        participation: 88,
        assignmentsCompleted: 18,
        assignmentsTotal: 20,
        parentEmail: 'sarah.johnson@email.com',
        parentPhone: '(555) 987-6543',
        emergencyContact: 'David Johnson - (555) 555-5555',
        allergies: 'None',
        specialNeeds: 'None',
        enrolledClasses: ['1', '2']
      },
      {
        id: '2',
        firstName: 'Michael',
        lastName: 'Chen',
        studentId: 'S002',
        email: 'michael.chen@email.com',
        phone: '(555) 234-5678',
        grade: 'B+',
        attendance: 89,
        participation: 92,
        assignmentsCompleted: 17,
        assignmentsTotal: 20,
        parentEmail: 'lisa.chen@email.com',
        parentPhone: '(555) 876-5432',
        emergencyContact: 'James Chen - (555) 444-4444',
        allergies: 'Peanuts',
        specialNeeds: 'Extended time for tests',
        enrolledClasses: ['1', '3']
      },
      {
        id: '3',
        firstName: 'Sophia',
        lastName: 'Rodriguez',
        studentId: 'S003',
        email: 'sophia.rodriguez@email.com',
        phone: '(555) 345-6789',
        grade: 'A-',
        attendance: 92,
        participation: 85,
        assignmentsCompleted: 19,
        assignmentsTotal: 20,
        parentEmail: 'maria.rodriguez@email.com',
        parentPhone: '(555) 765-4321',
        emergencyContact: 'Carlos Rodriguez - (555) 333-3333',
        allergies: 'Dust',
        specialNeeds: 'Prefer visual aids',
        enrolledClasses: ['2', '3']
      }
    ];

    setClasses(mockClasses);
    setStudents(mockStudents);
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
    if (!selectedClass) return [];
    
    return students.filter(student => 
      student.enrolledClasses.includes(selectedClass.id) &&
      (student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
       student.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
       student.studentId.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  };

  const handleAddStudent = () => {
    if (!currentStudent || !currentStudent.firstName || !currentStudent.lastName || !currentStudent.email) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    // In a real app, this would add the student to the backend
    Alert.alert('Success', 'Student added successfully!');
    setShowAddStudentModal(false);
    setCurrentStudent({
      firstName: '',
      lastName: '',
      studentId: '',
      email: '',
      phone: '',
      grade: '',
      attendance: 0,
      participation: 0,
      assignmentsCompleted: 0,
      assignmentsTotal: 0,
      parentEmail: '',
      parentPhone: '',
      emergencyContact: '',
      allergies: '',
      specialNeeds: '',
      enrolledClasses: []
    });
  };

  const updateStudent = () => {
    if (!currentStudent || !currentStudent.firstName || !currentStudent.lastName || !currentStudent.email) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    // In a real app, this would update the student in the backend
    Alert.alert('Success', 'Student updated successfully!');
    setShowStudentModal(false);
    setCurrentStudent(null);
  };

  const deleteStudent = (studentId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to remove this student from the class?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setStudents(students.filter(s => s.id !== studentId));
          }
        }
      ]
    );
  };

  const ClassItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.classItem}
      onPress={() => {
        setSelectedClass(item);
        setActiveTab('students');
      }}
    >
      <View style={styles.classHeader}>
        <Text style={styles.className}>{item.name}</Text>
        <View style={styles.enrollmentBadge}>
          <Text style={styles.enrollmentText}>{item.enrollment}/{item.maxEnrollment}</Text>
        </View>
      </View>
      
      <Text style={styles.classSubject}>{item.subject} • {item.gradeLevel}</Text>
      <Text style={styles.classSchedule}>{item.schedule}</Text>
      <Text style={styles.classRoom}>Room: {item.room}</Text>
      
      <View style={styles.classMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.term}</Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="people-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.enrollment} students</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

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
            <Text style={styles.statLabel}>Grade</Text>
            <Text style={styles.statValue}>{item.grade}</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Attendance</Text>
            <Text style={[styles.statValue, { color: item.attendance >= 90 ? COLORS.green600 : item.attendance >= 80 ? COLORS.orange600 : COLORS.red600 }]}>
              {item.attendance}%
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Participation</Text>
            <Text style={styles.statValue}>{item.participation}%</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.studentActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            setCurrentStudent(item);
            setShowStudentModal(true);
          }}
        >
          <Ionicons name="create-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteStudent(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {activeTab === 'classes' ? 'My Classes' : `Students - ${selectedClass?.name || ''}`}
        </Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            if (activeTab === 'classes') {
              setCurrentClass({
                name: '',
                subject: '',
                gradeLevel: '',
                period: '',
                room: '',
                enrollment: 0,
                maxEnrollment: 30,
                teacher: 'Current Teacher',
                schedule: '',
                term: 'Fall 2024'
              });
              setShowClassModal(true);
            } else {
              setCurrentStudent({
                firstName: '',
                lastName: '',
                studentId: '',
                email: '',
                phone: '',
                grade: '',
                attendance: 0,
                participation: 0,
                assignmentsCompleted: 0,
                assignmentsTotal: 0,
                parentEmail: '',
                parentPhone: '',
                emergencyContact: '',
                allergies: '',
                specialNeeds: '',
                enrolledClasses: [selectedClass?.id || '']
              });
              setShowAddStudentModal(true);
            }
          }}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>
            {activeTab === 'classes' ? 'Add Class' : 'Add Student'}
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'students' && (
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray500} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search students..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      )}

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'classes' && styles.activeTabButton
          ]}
          onPress={() => {
            setActiveTab('classes');
            setSelectedClass(null);
          }}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'classes' && styles.activeTabText
          ]}>
            Classes
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{classes.length}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'students' && styles.activeTabButton
          ]}
          onPress={() => {
            if (selectedClass) {
              setActiveTab('students');
            }
          }}
          disabled={!selectedClass}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'students' && styles.activeTabText
          ]}>
            Students
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{getFilteredStudents().length}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {activeTab === 'classes' ? (
        <FlatList
          data={classes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ClassItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          data={getFilteredStudents()}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <StudentItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* View Student Modal */}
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
                {currentStudent?.firstName && currentStudent?.lastName 
                  ? `${currentStudent.firstName} ${currentStudent.lastName}`
                  : 'Student Details'}
              </Text>
              <TouchableOpacity onPress={() => setShowStudentModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.studentDetails}>
                <View style={styles.avatarLarge}>
                  <Text style={styles.avatarLargeText}>
                    {currentStudent?.firstName?.charAt(0) || 'N'}{currentStudent?.lastName?.charAt(0) || 'A'}
                  </Text>
                </View>
                
                <View style={styles.detailSection}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Student ID:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.studentId || 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Email:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.email || 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Phone:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.phone || 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Parent Email:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.parentEmail || 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Parent Phone:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.parentPhone || 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Emergency Contact:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.emergencyContact || 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Grade:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.grade || 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Attendance:</Text>
                    <Text style={[styles.detailValue, { color: currentStudent?.attendance >= 90 ? COLORS.green600 : currentStudent?.attendance >= 80 ? COLORS.orange600 : COLORS.red600 }]}>
                      {currentStudent?.attendance || 0}%
                    </Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Participation:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.participation || 0}%</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Assignments:</Text>
                    <Text style={styles.detailValue}>
                      {currentStudent?.assignmentsCompleted || 0}/{currentStudent?.assignmentsTotal || 0}
                    </Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Allergies:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.allergies || 'N/A'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Special Needs:</Text>
                    <Text style={styles.detailValue}>{currentStudent?.specialNeeds || 'N/A'}</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.contactButton}
                  onPress={() => {
                    if (currentStudent?.parentEmail) {
                      Alert.alert('Contact', `Contacting ${currentStudent.parentEmail}...`);
                    } else {
                      Alert.alert('Contact', 'No parent email available');
                    }
                  }}
                >
                  <Ionicons name="mail-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Contact Parent</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.editButtonFull}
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

      {/* Add Student Modal */}
      <Modal
        visible={showAddStudentModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAddStudentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.fullScreenModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Student</Text>
              <TouchableOpacity onPress={() => setShowAddStudentModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.input}
                placeholder="First Name"
                value={currentStudent?.firstName || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, firstName: text} : {firstName: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Last Name"
                value={currentStudent?.lastName || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, lastName: text} : {lastName: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Student ID"
                value={currentStudent?.studentId || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, studentId: text} : {studentId: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={currentStudent?.email || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, email: text} : {email: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Phone"
                value={currentStudent?.phone || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, phone: text} : {phone: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Parent Email"
                value={currentStudent?.parentEmail || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, parentEmail: text} : {parentEmail: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Parent Phone"
                value={currentStudent?.parentPhone || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, parentPhone: text} : {parentPhone: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Emergency Contact"
                value={currentStudent?.emergencyContact || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, emergencyContact: text} : {emergencyContact: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Allergies"
                value={currentStudent?.allergies || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, allergies: text} : {allergies: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Special Needs"
                value={currentStudent?.specialNeeds || ''}
                onChangeText={(text) => setCurrentStudent(prev => prev ? {...prev, specialNeeds: text} : {specialNeeds: text})}
              />
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowAddStudentModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={handleAddStudent}
                >
                  <Text style={styles.addButtonText}>Add</Text>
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: COLORS.white,
    marginLeft: 6,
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
  tabCount: {
    backgroundColor: COLORS.blue600,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  tabCountText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  classItem: {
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
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    flex: 1,
  },
  enrollmentBadge: {
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  enrollmentText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  classSubject: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  classSchedule: {
    fontSize: 12,
    color: COLORS.blue600,
    marginBottom: 4,
  },
  classRoom: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  classMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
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
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginLeft: 12,
  },
  editButton: {
    backgroundColor: COLORS.blue600,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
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
  fullScreenModal: {
    maxHeight: '90%',
    width: '95%',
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
  detailSection: {
    marginBottom: 16,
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
  editButtonFull: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue600,
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  actionButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    color: COLORS.gray700,
    fontWeight: '500',
  },
  addButton: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.blue600,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  addButtonText: {
    color: COLORS.white,
    fontWeight: '500',
  },
});

export default ClassRoster;