import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'student',
    department: '',
    phone: '',
    status: 'active'
  });

  // Mock data for users
  const mockUsers = [
    {
      id: 'U001',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@university.edu',
      role: 'student',
      department: 'Computer Science',
      phone: '+1-234-567-8900',
      status: 'active',
      joinDate: new Date('2023-09-01'),
      lastLogin: new Date('2024-01-15T10:30:00'),
      enrolledCourses: 4,
      gpa: 3.7
    },
    {
      id: 'U002',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@university.edu',
      role: 'instructor',
      department: 'Mathematics',
      phone: '+1-234-567-8901',
      status: 'active',
      joinDate: new Date('2022-08-15'),
      lastLogin: new Date('2024-01-15T09:45:00'),
      taughtCourses: 3,
      avgRating: 4.5
    },
    {
      id: 'U003',
      firstName: 'Robert',
      lastName: 'Johnson',
      email: 'robert.johnson@university.edu',
      role: 'admin',
      department: 'IT Administration',
      phone: '+1-234-567-8902',
      status: 'active',
      joinDate: new Date('2021-06-01'),
      lastLogin: new Date('2024-01-15T08:20:00'),
      permissions: ['manage_users', 'manage_courses', 'view_reports']
    },
    {
      id: 'U004',
      firstName: 'Emily',
      lastName: 'Davis',
      email: 'emily.davis@university.edu',
      role: 'student',
      department: 'Physics',
      phone: '+1-234-567-8903',
      status: 'inactive',
      joinDate: new Date('2023-09-01'),
      lastLogin: new Date('2023-12-10T14:20:00'),
      enrolledCourses: 2,
      gpa: 3.9
    },
    {
      id: 'U005',
      firstName: 'Michael',
      lastName: 'Wilson',
      email: 'michael.wilson@university.edu',
      role: 'instructor',
      department: 'Chemistry',
      phone: '+1-234-567-8904',
      status: 'active',
      joinDate: new Date('2022-01-10'),
      lastLogin: new Date('2024-01-14T16:30:00'),
      taughtCourses: 2,
      avgRating: 4.2
    },
    {
      id: 'U006',
      firstName: 'Sarah',
      lastName: 'Brown',
      email: 'sarah.brown@university.edu',
      role: 'student',
      department: 'Biology',
      phone: '+1-234-567-8905',
      status: 'suspended',
      joinDate: new Date('2023-09-01'),
      lastLogin: new Date('2023-11-20T09:15:00'),
      enrolledCourses: 3,
      gpa: 3.4
    },
    {
      id: 'U007',
      firstName: 'David',
      lastName: 'Miller',
      email: 'david.miller@university.edu',
      role: 'student',
      department: 'Engineering',
      phone: '+1-234-567-8906',
      status: 'active',
      joinDate: new Date('2023-09-01'),
      lastLogin: new Date('2024-01-14T22:30:00'),
      enrolledCourses: 5,
      gpa: 3.8
    },
    {
      id: 'U008',
      firstName: 'Lisa',
      lastName: 'Anderson',
      email: 'lisa.anderson@university.edu',
      role: 'instructor',
      department: 'History',
      phone: '+1-234-567-8907',
      status: 'active',
      joinDate: new Date('2021-08-20'),
      lastLogin: new Date('2024-01-14T20:15:00'),
      taughtCourses: 4,
      avgRating: 4.7
    }
  ];

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, filterRole, filterStatus, searchQuery]);

  const loadUsers = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setUsers(mockUsers);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  };

  const filterUsers = () => {
    let filtered = [...users];
    
    if (filterRole !== 'all') {
      filtered = filtered.filter(user => user.role === filterRole);
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(user => user.status === filterStatus);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(user => 
        user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.department.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredUsers(filtered);
  };

  const createUser = async () => {
    if (!newUser.firstName || !newUser.lastName || !newUser.email) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(newUser.email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    const user = {
      id: `U${(users.length + 1).toString().padStart(3, '0')}`,
      ...newUser,
      joinDate: new Date(),
      lastLogin: null,
      enrolledCourses: 0,
      taughtCourses: 0,
      gpa: null,
      avgRating: null
    };

    setUsers([user, ...users]);
    setShowCreateModal(false);
    setNewUser({
      firstName: '',
      lastName: '',
      email: '',
      role: 'student',
      department: '',
      phone: '',
      status: 'active'
    });
    
    Alert.alert('Success', 'User created successfully');
  };

  const updateUser = async (updatedUser) => {
    setUsers(users.map(user => user.id === updatedUser.id ? updatedUser : user));
    setShowUserModal(false);
    setSelectedUser(null);
    Alert.alert('Success', 'User updated successfully');
  };

  const deleteUser = (userId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this user? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            setUsers(users.filter(user => user.id !== userId));
            setShowUserModal(false);
            setSelectedUser(null);
            Alert.alert('Success', 'User deleted successfully');
          }
        }
      ]
    );
  };

  const toggleUserStatus = (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: newStatus } : user
    ));
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return COLORS.red600;
      case 'instructor': return COLORS.blue600;
      case 'student': return COLORS.green600;
      default: return COLORS.gray600;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return COLORS.green600;
      case 'inactive': return COLORS.orange600;
      case 'suspended': return COLORS.red600;
      default: return COLORS.gray600;
    }
  };

  const UserItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.userItem}
      onPress={() => {
        setSelectedUser(item);
        setShowUserModal(true);
      }}
    >
      <View style={styles.userInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.firstName.charAt(0)}{item.lastName.charAt(0)}
          </Text>
        </View>
        <View style={styles.userData}>
          <Text style={styles.userName}>{item.firstName} {item.lastName}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <Text style={styles.userDepartment}>{item.department}</Text>
        </View>
      </View>
      
      <View style={styles.userMeta}>
        <View style={[styles.roleBadge, { borderColor: getRoleColor(item.role) }]}>
          <Text style={[styles.roleText, { color: getRoleColor(item.role) }]}>{item.role}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
        <Text style={styles.joinDate}>{item.joinDate.toLocaleDateString()}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading users...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>User Management</Text>
        <Text style={styles.headerSubtitle}>Manage users, roles, and permissions</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="people-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{users.length}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="person-add-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>
              {users.filter(u => u.status === 'active').length}
            </Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="person-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>
              {users.filter(u => u.role === 'student').length}
            </Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="school-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>
              {users.filter(u => u.role === 'instructor').length}
            </Text>
            <Text style={styles.statLabel}>Instructors</Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Role:</Text>
              <View style={styles.filterButtons}>
                {['all', 'student', 'instructor', 'admin'].map(role => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.filterButton,
                      filterRole === role && styles.activeFilterButton
                    ]}
                    onPress={() => setFilterRole(role)}
                  >
                    <Text style={[
                      styles.filterButtonText,
                      filterRole === role && styles.activeFilterButtonText
                    ]}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Status:</Text>
              <View style={styles.filterButtons}>
                {['all', 'active', 'inactive', 'suspended'].map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterButton,
                      filterStatus === status && styles.activeFilterButton
                    ]}
                    onPress={() => setFilterStatus(status)}
                  >
                    <Text style={[
                      styles.filterButtonText,
                      filterStatus === status && styles.activeFilterButtonText
                    ]}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>Add User</Text>
        </TouchableOpacity>
      </View>

      {/* Users List */}
      <FlatList
        data={filteredUsers}
        renderItem={({ item }) => <UserItem item={item} />}
        keyExtractor={(item) => item.id}
        style={styles.usersList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No users found</Text>
            <Text style={styles.emptyStateSubtext}>Try adjusting your filters or search criteria</Text>
          </View>
        }
      />

      {/* User Detail Modal */}
      <Modal
        visible={!!selectedUser}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>User Details</Text>
            <TouchableOpacity
              onPress={() => {
                setShowUserModal(false);
                setSelectedUser(null);
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedUser && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.userAvatarSection}>
                <View style={[styles.avatarLarge, { borderColor: getRoleColor(selectedUser.role) }]}>
                  <Text style={styles.avatarTextLarge}>
                    {selectedUser.firstName.charAt(0)}{selectedUser.lastName.charAt(0)}
                  </Text>
                </View>
                <Text style={styles.userNameLarge}>{selectedUser.firstName} {selectedUser.lastName}</Text>
                <Text style={styles.userRole}>{selectedUser.role}</Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Personal Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>First Name:</Text>
                  <Text style={styles.detailValue}>{selectedUser.firstName}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Last Name:</Text>
                  <Text style={styles.detailValue}>{selectedUser.lastName}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email:</Text>
                  <Text style={styles.detailValue}>{selectedUser.email}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Phone:</Text>
                  <Text style={styles.detailValue}>{selectedUser.phone}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Department:</Text>
                  <Text style={styles.detailValue}>{selectedUser.department}</Text>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Account Information</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedUser.status) }]}>
                    <Text style={styles.statusText}>{selectedUser.status}</Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Join Date:</Text>
                  <Text style={styles.detailValue}>{selectedUser.joinDate.toLocaleDateString()}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Last Login:</Text>
                  <Text style={styles.detailValue}>
                    {selectedUser.lastLogin ? selectedUser.lastLogin.toLocaleString() : 'Never'}
                  </Text>
                </View>
              </View>
              
              {selectedUser.role === 'student' && (
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Student Information</Text>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Enrolled Courses:</Text>
                    <Text style={styles.detailValue}>{selectedUser.enrolledCourses}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>GPA:</Text>
                    <Text style={styles.detailValue}>{selectedUser.gpa ? selectedUser.gpa.toFixed(2) : 'N/A'}</Text>
                  </View>
                </View>
              )}
              
              {selectedUser.role === 'instructor' && (
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Instructor Information</Text>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Taught Courses:</Text>
                    <Text style={styles.detailValue}>{selectedUser.taughtCourses}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Avg. Rating:</Text>
                    <Text style={styles.detailValue}>{selectedUser.avgRating ? selectedUser.avgRating.toFixed(1) : 'N/A'}</Text>
                  </View>
                </View>
              )}
              
              {selectedUser.role === 'admin' && (
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Permissions</Text>
                  
                  <View style={styles.permissionsContainer}>
                    {selectedUser.permissions ? selectedUser.permissions.map((perm, index) => (
                      <View key={index} style={styles.permissionBadge}>
                        <Text style={styles.permissionText}>{perm}</Text>
                      </View>
                    )) : (
                      <Text style={styles.noPermissionsText}>No specific permissions assigned</Text>
                    )}
                  </View>
                </View>
              )}
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.statusButton]}
                  onPress={() => toggleUserStatus(selectedUser.id, selectedUser.status)}
                >
                  <Text style={styles.actionButtonText}>
                    {selectedUser.status === 'active' ? 'Deactivate' : 'Activate'}
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => {
                    setNewUser(selectedUser);
                    setShowUserModal(false);
                    setShowCreateModal(true);
                  }}
                >
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteUser(selectedUser.id)}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Create/Edit User Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {selectedUser ? 'Edit User' : 'Create New User'}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowCreateModal(false);
                setSelectedUser(null);
                setNewUser({
                  firstName: '',
                  lastName: '',
                  email: '',
                  role: 'student',
                  department: '',
                  phone: '',
                  status: 'active'
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.createForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>First Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter first name"
                value={newUser.firstName}
                onChangeText={(text) => setNewUser({...newUser, firstName: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Last Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter last name"
                value={newUser.lastName}
                onChangeText={(text) => setNewUser({...newUser, lastName: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter email address"
                value={newUser.email}
                onChangeText={(text) => setNewUser({...newUser, email: text})}
                keyboardType="email-address"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter phone number"
                value={newUser.phone}
                onChangeText={(text) => setNewUser({...newUser, phone: text})}
                keyboardType="phone-pad"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Department</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter department"
                value={newUser.department}
                onChangeText={(text) => setNewUser({...newUser, department: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Role</Text>
              <View style={styles.pickerContainer}>
                {['student', 'instructor', 'admin'].map(role => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.pickerOption,
                      newUser.role === role && styles.selectedPickerOption
                    ]}
                    onPress={() => setNewUser({...newUser, role})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      newUser.role === role && styles.selectedPickerOptionText
                    ]}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.pickerContainer}>
                {['active', 'inactive', 'suspended'].map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.pickerOption,
                      newUser.status === status && styles.selectedPickerOption
                    ]}
                    onPress={() => setNewUser({...newUser, status})}
                  >
                    <Text style={[
                      styles.pickerOptionText,
                      newUser.status === status && styles.selectedPickerOptionText
                    ]}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => {
                  setShowCreateModal(false);
                  setSelectedUser(null);
                  setNewUser({
                    firstName: '',
                    lastName: '',
                    email: '',
                    role: 'student',
                    department: '',
                    phone: '',
                    status: 'active'
                  });
                }}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.saveButton]}
                onPress={selectedUser ? () => updateUser({ ...selectedUser, ...newUser }) : createUser}
              >
                <Text style={styles.actionButtonText}>
                  {selectedUser ? 'Update User' : 'Create User'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignItems: 'center',
    marginHorizontal: 2,
    minWidth: 80,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 4,
  },
  controlsContainer: {
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  filterContainer: {
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterGroup: {
    flex: 1,
    marginRight: 16,
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    marginBottom: 8,
  },
  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: 12,
    color: COLORS.text,
  },
  activeFilterButtonText: {
    color: 'white',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  usersList: {
    flex: 1,
  },
  userItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray200,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  userData: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  userEmail: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  userDepartment: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  userMeta: {
    alignItems: 'flex-end',
  },
  roleBadge: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 4,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  joinDate: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: COLORS.gray600,
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  userAvatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    backgroundColor: COLORS.gray200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarTextLarge: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  userNameLarge: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  userRole: {
    fontSize: 16,
    color: COLORS.gray600,
    marginTop: 4,
  },
  detailSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray600,
    width: 100,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  permissionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  permissionBadge: {
    backgroundColor: COLORS.gray200,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  permissionText: {
    fontSize: 12,
    color: COLORS.text,
  },
  noPermissionsText: {
    fontSize: 14,
    color: COLORS.gray600,
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: 16,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  statusButton: {
    backgroundColor: COLORS.orange600,
  },
  editButton: {
    backgroundColor: COLORS.blue600,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
  },
  cancelButton: {
    backgroundColor: COLORS.gray500,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  createForm: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pickerOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedPickerOption: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pickerOptionText: {
    fontSize: 14,
    color: COLORS.text,
  },
  selectedPickerOptionText: {
    color: 'white',
  },
});

export default UserManagementPage;