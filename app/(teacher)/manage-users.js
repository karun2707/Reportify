import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useData } from '../context/DataContext'; // --- Import the icon library ---



const ManageUsersScreen = () => {
  const router = useRouter();
  const { getAllUsers, getAllStudents, getAllTeachers } = useData();
  
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalAdmins: 0,
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    const allUsers = getAllUsers();
    setUsers(allUsers);
    setFilteredUsers(allUsers);
    
    // Calculate stats
    const students = allUsers.filter(u => u.role === 'student');
    const teachers = allUsers.filter(u => u.role === 'teacher');
    const admins = allUsers.filter(u => u.role === 'admin');
    
    setStats({
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalAdmins: admins.length,
    });
  };

  useEffect(() => {
    filterUsers();
  }, [searchQuery, roleFilter, users]);

  const filterUsers = () => {
    let filtered = users;
    
    // Filter by role
    if (roleFilter !== 'all') {
      filtered = filtered.filter(u => u.role === roleFilter);
    }
    
    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(u =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.rollNo && u.rollNo.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    setFilteredUsers(filtered);
  };

  // Renders each user card
  const renderUserCard = ({ item }) => {
    const getRoleStyle = (role) => {
      switch (role) {
        case 'Admin':
          return styles.roleAdmin;
        case 'Teacher':
        case 'HOD':
          return styles.roleFaculty;
        default:
          return styles.roleStudent;
      }
    };

    return (
      <TouchableOpacity
        style={styles.userCard}
        onPress={() => {
          router.push(`/(teacher)/user-details?id=${item.id}`);
        }}>
        {/* --- Icon Added --- */}
        <Ionicons
          name="person-circle-outline"
          size={40}
          color="#6b7280"
          style={styles.userIcon}
        />
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
        </View>
        <View style={[styles.roleBadge, getRoleStyle(item.role)]}>
          <Text style={styles.roleText}>{item.role}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'User Management', headerStyle: { backgroundColor: '#374151' }, headerTintColor: '#fff' }} />

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="school-outline" size={24} color="#2563eb" />
          <Text style={styles.statValue}>{stats.totalStudents}</Text>
          <Text style={styles.statLabel}>Students</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="people-outline" size={24} color="#f97316" />
          <Text style={styles.statValue}>{stats.totalTeachers}</Text>
          <Text style={styles.statLabel}>Teachers</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="shield-outline" size={24} color="#374151" />
          <Text style={styles.statValue}>{stats.totalAdmins}</Text>
          <Text style={styles.statLabel}>Admins</Text>
        </View>
      </View>

      {/* Role Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterTab, roleFilter === 'all' && styles.filterTabActive]}
          onPress={() => setRoleFilter('all')}>
          <Text style={[styles.filterText, roleFilter === 'all' && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, roleFilter === 'student' && styles.filterTabActive]}
          onPress={() => setRoleFilter('student')}>
          <Text style={[styles.filterText, roleFilter === 'student' && styles.filterTextActive]}>Students</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, roleFilter === 'teacher' && styles.filterTabActive]}
          onPress={() => setRoleFilter('teacher')}>
          <Text style={[styles.filterText, roleFilter === 'teacher' && styles.filterTextActive]}>Teachers</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, roleFilter === 'admin' && styles.filterTabActive]}
          onPress={() => setRoleFilter('admin')}>
          <Text style={[styles.filterText, roleFilter === 'admin' && styles.filterTextActive]}>Admins</Text>
        </TouchableOpacity>
      </View>

      {/* --- Search Bar --- */}
      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <Ionicons
            name="search-outline"
            size={20}
            color="#6b7280"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or email..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* --- User List --- */}
      <FlatList
        data={filteredUsers}
        renderItem={renderUserCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
      />

      {/* --- Floating Action Button (FAB) --- */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(admin)/create-user')}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f4f6f8',
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#374151',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  filterTextActive: {
    color: '#fff',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
  },
  searchInput: {
    backgroundColor: '#f4f6f8',
    height: 44,
    borderRadius: 12,
    paddingLeft: 44, // Make room for icon
    paddingRight: 16,
    fontSize: 16,
  },
  listContainer: {
    padding: 16,
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row', // --- Align icon and text ---
    alignItems: 'center', // --- Vertically center ---
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  userIcon: {
    marginRight: 12, // --- Space between icon and text ---
  },
  userInfo: {
    flex: 1, // --- Take remaining space ---
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  userEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8, // Space from user info
  },
  roleText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#fff',
  },
  roleStudent: {
    backgroundColor: '#6200ee',
  },
  roleFaculty: {
    backgroundColor: '#3b82f6',
  },
  roleAdmin: {
    backgroundColor: '#374151',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6200ee',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowRadius: 4,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
  },
  fabText: {
    // This is no longer needed, we are using an icon
  },
});

export default ManageUsersScreen;