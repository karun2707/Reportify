import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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

const QuickActionCard = ({ title, subtitle, icon, color, onPress }) => (
  <TouchableOpacity 
    style={[styles.actionCard, { borderColor: color }]}
    onPress={onPress}
  >
    <View style={[styles.actionIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <View style={styles.actionContent}>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionSubtitle}>{subtitle}</Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={COLORS.gray600} />
  </TouchableOpacity>
);

const FavoriteAction = ({ title, icon, color, onPress }) => (
  <TouchableOpacity 
    style={styles.favoriteAction}
    onPress={onPress}
  >
    <View style={[styles.favoriteIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <Text style={styles.favoriteTitle}>{title}</Text>
  </TouchableOpacity>
);

const RecentActivity = ({ title, time, icon, color }) => (
  <View style={styles.activityItem}>
    <View style={[styles.activityIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={16} color={color} />
    </View>
    <View style={styles.activityContent}>
      <Text style={styles.activityTitle}>{title}</Text>
      <Text style={styles.activityTime}>{time}</Text>
    </View>
  </View>
);

export default function QuickActionsScreen() {
  const [favorites, setFavorites] = useState([
    { id: '1', title: 'Grade Assignments', icon: 'star', color: COLORS.warning, selected: true },
    { id: '2', title: 'Take Attendance', icon: 'checkmark-circle', color: COLORS.success, selected: true },
    { id: '3', title: 'View Schedule', icon: 'calendar', color: COLORS.primary, selected: true },
    { id: '4', title: 'Class Roster', icon: 'people', color: COLORS.info, selected: false },
    { id: '5', title: 'Create Lesson', icon: 'document-text', color: COLORS.secondary, selected: true },
  ]);

  const [recentActivities] = useState([
    { id: '1', title: 'Graded 15 Math Assignments', time: '5 min ago', icon: 'star', color: COLORS.warning },
    { id: '2', title: 'Took Attendance: Physics Class', time: '1 hour ago', icon: 'checkmark-circle', color: COLORS.success },
    { id: '3', title: 'Created New Lesson Plan', time: '2 hours ago', icon: 'document-text', color: COLORS.primary },
    { id: '4', title: 'Sent Parent Communication', time: '1 day ago', icon: 'mail', color: COLORS.info },
  ]);

  const [courses] = useState([
    { id: '1', name: 'Advanced Mathematics', students: 35 },
    { id: '2', name: 'Physics Fundamentals', students: 42 },
    { id: '3', name: 'Chemistry Principles', students: 28 },
  ]);

  const handleActionPress = (action) => {
    Alert.alert(
      'Quick Action',
      `Performing action: ${action}`,
      [{ text: 'OK' }]
    );
  };

  const toggleFavorite = (id) => {
    setFavorites(favorites.map(fav => 
      fav.id === id ? { ...fav, selected: !fav.selected } : fav
    ));
  };

  const filteredFavorites = favorites.filter(fav => fav.selected);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Teacher Quick Actions</Text>
        <Text style={styles.headerSubtitle}>Fast access to your teaching tools and resources</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Courses</Text>
        
        {courses.map(course => (
          <View key={course.id} style={styles.courseItem}>
            <View style={styles.courseInfo}>
              <Text style={styles.courseName}>{course.name}</Text>
              <Text style={styles.courseStudents}>{course.students} students</Text>
            </View>
            <TouchableOpacity style={styles.courseAction}>
              <Ionicons name="chevron-forward" size={20} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
        ))}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Favorite Actions</Text>
        <Text style={styles.sectionSubtitle}>Customize your quick access menu</Text>
        
        <View style={styles.favoritesGrid}>
          {filteredFavorites.map(favorite => (
            <FavoriteAction
              key={favorite.id}
              title={favorite.title}
              icon={favorite.icon}
              color={favorite.color}
              onPress={() => handleActionPress(favorite.title)}
            />
          ))}
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <QuickActionCard
          title="Grade Assignments"
          subtitle="Review and grade student work"
          icon="star"
          color={COLORS.warning}
          onPress={() => handleActionPress('Grade Assignments')}
        />
        
        <QuickActionCard
          title="Take Attendance"
          subtitle="Record student attendance"
          icon="checkmark-circle"
          color={COLORS.success}
          onPress={() => handleActionPress('Take Attendance')}
        />
        
        <QuickActionCard
          title="Create Assignment"
          subtitle="Design new assignments"
          icon="document-text"
          color={COLORS.primary}
          onPress={() => handleActionPress('Create Assignment')}
        />
        
        <QuickActionCard
          title="Class Roster"
          subtitle="Manage student lists"
          icon="people"
          color={COLORS.info}
          onPress={() => handleActionPress('Class Roster')}
        />
        
        <QuickActionCard
          title="Lesson Plans"
          subtitle="View and edit plans"
          icon="book"
          color={COLORS.secondary}
          onPress={() => handleActionPress('Lesson Plans')}
        />
        
        <QuickActionCard
          title="Parent Communication"
          subtitle="Send updates to parents"
          icon="mail"
          color={COLORS.danger}
          onPress={() => handleActionPress('Parent Communication')}
        />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        
        {recentActivities.map(activity => (
          <RecentActivity
            key={activity.id}
            title={activity.title}
            time={activity.time}
            icon={activity.icon}
            color={activity.color}
          />
        ))}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Manage Favorites</Text>
        <Text style={styles.sectionSubtitle}>Select which actions appear in your favorites</Text>
        
        {favorites.map(favorite => (
          <TouchableOpacity 
            key={favorite.id}
            style={styles.favoriteManagerItem}
            onPress={() => toggleFavorite(favorite.id)}
          >
            <View style={styles.favoriteManagerInfo}>
              <View style={[styles.favoriteManagerIcon, { backgroundColor: favorite.color + '20' }]}>
                <Ionicons name={favorite.icon} size={20} color={favorite.color} />
              </View>
              <Text style={styles.favoriteManagerTitle}>{favorite.title}</Text>
            </View>
            <Ionicons 
              name={favorite.selected ? "checkmark-circle" : "ellipse-outline"} 
              size={24} 
              color={favorite.selected ? COLORS.success : COLORS.gray400} 
            />
          </TouchableOpacity>
        ))}
      </View>
      
      <View style={styles.quickTips}>
        <Text style={styles.tipsTitle}>Quick Tips</Text>
        <Text style={styles.tipText}>• Access grading tools with a single tap</Text>
        <Text style={styles.tipText}>• Track attendance efficiently</Text>
        <Text style={styles.tipText}>• Send parent communications instantly</Text>
        <Text style={styles.tipText}>• Manage all courses from one place</Text>
        <Text style={styles.tipText}>• Customize actions to match your workflow</Text>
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
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 15,
  },
  courseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  courseInfo: {},
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  courseStudents: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  courseAction: {
    padding: 8,
  },
  favoritesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  favoriteAction: {
    alignItems: 'center',
    padding: 15,
    margin: 5,
    backgroundColor: COLORS.gray50,
    borderRadius: 10,
    flex: 1,
    minWidth: 100,
  },
  favoriteIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  favoriteTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray800,
    textAlign: 'center',
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: COLORS.white,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  actionSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  activityIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  activityTime: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  favoriteManagerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  favoriteManagerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteManagerIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  favoriteManagerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  quickTips: {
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
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 10,
  },
  tipText: {
    fontSize: 14,
    color: COLORS.gray700,
    marginBottom: 5,
  },
});