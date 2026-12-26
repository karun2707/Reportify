import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const AchievementsPage = () => {
  const [achievements, setAchievements] = useState([]);
  const [filteredAchievements, setFilteredAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for achievements
  const mockAchievements = [
    {
      id: '1',
      title: 'Perfect Attendance',
      description: 'Maintained 100% attendance for a full semester',
      category: 'attendance',
      rarity: 'common',
      earned: true,
      earnedDate: new Date('2023-12-15'),
      points: 50,
      icon: 'trophy-outline',
      color: COLORS.gold || COLORS.orange600
    },
    {
      id: '2',
      title: 'Top Performer',
      description: 'Achieved GPA of 3.8 or higher',
      category: 'academic',
      rarity: 'rare',
      earned: true,
      earnedDate: new Date('2023-11-20'),
      points: 100,
      icon: 'medal-outline',
      color: COLORS.gold || COLORS.orange600
    },
    {
      id: '3',
      title: 'Assignment Master',
      description: 'Submitted 20 assignments on time',
      category: 'productivity',
      rarity: 'common',
      earned: true,
      earnedDate: new Date('2023-10-10'),
      points: 75,
      icon: 'checkmark-circle-outline',
      color: COLORS.green600
    },
    {
      id: '4',
      title: 'Research Scholar',
      description: 'Participated in a research project',
      category: 'research',
      rarity: 'epic',
      earned: false,
      points: 200,
      icon: 'school-outline',
      color: COLORS.purple600
    },
    {
      id: '5',
      title: 'Community Leader',
      description: 'Participated in 5 community service events',
      category: 'community',
      rarity: 'rare',
      earned: false,
      points: 150,
      icon: 'people-outline',
      color: COLORS.blue600
    },
    {
      id: '6',
      title: 'Early Bird',
      description: 'Arrived early to 30 classes',
      category: 'attendance',
      rarity: 'common',
      earned: true,
      earnedDate: new Date('2023-09-30'),
      points: 40,
      icon: 'sunny-outline',
      color: COLORS.orange600
    },
    {
      id: '7',
      title: 'Quiz Whiz',
      description: 'Scored 90% or higher on 10 quizzes',
      category: 'academic',
      rarity: 'rare',
      earned: false,
      points: 125,
      icon: 'reader-outline',
      color: COLORS.blue600
    },
    {
      id: '8',
      title: 'Collaboration Champion',
      description: 'Successfully completed 5 group projects',
      category: 'collaboration',
      rarity: 'common',
      earned: true,
      earnedDate: new Date('2023-12-05'),
      points: 60,
      icon: 'git-network-outline',
      color: COLORS.green600
    }
  ];

  useEffect(() => {
    loadAchievements();
  }, []);

  useEffect(() => {
    filterAchievements();
  }, [achievements, filterCategory, filterStatus, searchQuery]);

  const loadAchievements = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setAchievements(mockAchievements);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAchievements();
    setRefreshing(false);
  };

  const filterAchievements = () => {
    let filtered = [...achievements];
    
    if (filterCategory !== 'all') {
      filtered = filtered.filter(achievement => achievement.category === filterCategory);
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(achievement => 
        filterStatus === 'earned' ? achievement.earned : !achievement.earned
      );
    }
    
    if (searchQuery) {
      filtered = filtered.filter(achievement => 
        achievement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        achievement.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredAchievements(filtered);
  };

  const getTotalPoints = () => {
    return achievements.filter(a => a.earned).reduce((sum, achievement) => sum + achievement.points, 0);
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common': return COLORS.gray600;
      case 'rare': return COLORS.blue600;
      case 'epic': return COLORS.purple600;
      case 'legendary': return COLORS.orange600;
      default: return COLORS.gray600;
    }
  };

  const getRarityLabel = (rarity) => {
    switch (rarity) {
      case 'common': return 'Common';
      case 'rare': return 'Rare';
      case 'epic': return 'Epic';
      case 'legendary': return 'Legendary';
      default: return 'Unknown';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'academic': return 'school-outline';
      case 'attendance': return 'checkmark-circle-outline';
      case 'productivity': return 'timer-outline';
      case 'research': return 'flask-outline';
      case 'community': return 'people-outline';
      case 'collaboration': return 'git-network-outline';
      default: return 'star-outline';
    }
  };

  const AchievementItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.achievementItem, !item.earned && styles.lockedAchievement]}
      onPress={() => setSelectedAchievement(item)}
    >
      <View style={[styles.achievementIcon, { borderColor: item.color }]}>
        <Ionicons 
          name={item.icon} 
          size={32} 
          color={item.earned ? item.color : COLORS.gray400} 
        />
        {!item.earned && (
          <View style={styles.lockOverlay}>
            <Ionicons name="lock-closed-outline" size={16} color={COLORS.white} />
          </View>
        )}
      </View>
      
      <View style={styles.achievementInfo}>
        <View style={styles.achievementHeader}>
          <Text style={[styles.achievementTitle, !item.earned && styles.lockedText]}>
            {item.title}
          </Text>
          <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(item.rarity) }]}>
            <Text style={styles.rarityText}>{getRarityLabel(item.rarity)}</Text>
          </View>
        </View>
        
        <Text style={[styles.achievementDescription, !item.earned && styles.lockedText]}>
          {item.description}
        </Text>
        
        <View style={styles.achievementMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="star-outline" size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>{item.points} pts</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name={getCategoryIcon(item.category)} size={14} color={COLORS.gray600} />
            <Text style={styles.metaText}>{item.category}</Text>
          </View>
          
          {item.earned && item.earnedDate && (
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
              <Text style={styles.metaText}>
                {item.earnedDate.toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading achievements...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        bounces={true}
      >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Achievements</Text>
        <Text style={styles.headerSubtitle}>Earn rewards and track your progress</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="trophy-outline" size={24} color={COLORS.gold || COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>{getTotalPoints()}</Text>
            <Text style={styles.statLabel}>Total Points</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>
              {achievements.filter(a => a.earned).length}
            </Text>
            <Text style={styles.statLabel}>Earned</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="star-outline" size={24} color={COLORS.gray600} />
          <View>
            <Text style={styles.statValue}>
              {achievements.filter(a => !a.earned).length}
            </Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
        </View>
      </View>

      {/* Progress Section */}
      <View style={styles.progressSection}>
        <Text style={styles.progressTitle}>Achievement Progress</Text>
        <Text style={styles.progressText}>
          {achievements.filter(a => a.earned).length} of {achievements.length} achievements unlocked
        </Text>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${(achievements.filter(a => a.earned).length / achievements.length) * 100}%`,
                backgroundColor: COLORS.primary
              }
            ]} 
          />
        </View>
        <Text style={styles.progressPercent}>
          {Math.round((achievements.filter(a => a.earned).length / achievements.length) * 100)}% Complete
        </Text>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search achievements..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterContainer}>
          <View style={styles.filterRow}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Category:</Text>
              <View style={styles.filterButtons}>
                {['all', 'academic', 'attendance', 'productivity', 'research', 'community', 'collaboration'].map(category => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.filterButton,
                      filterCategory === category && styles.activeFilterButton
                    ]}
                    onPress={() => setFilterCategory(category)}
                  >
                    <Text style={[
                      styles.filterButtonText,
                      filterCategory === category && styles.activeFilterButtonText
                    ]}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Status:</Text>
              <View style={styles.filterButtons}>
                {['all', 'earned', 'available'].map(status => (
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
      </View>

      {/* Achievements List */}
      <View style={styles.achievementsList}>
        {filteredAchievements.map((item) => (
          <AchievementItem key={item.id} item={item} />
        ))}
        {filteredAchievements.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="trophy-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No achievements found</Text>
            <Text style={styles.emptyStateSubtext}>Keep working hard to unlock achievements</Text>
          </View>
        )}
      </View>
      </ScrollView>

      {/* Achievement Detail Modal */}
      <Modal
        visible={!!selectedAchievement}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Achievement Details</Text>
            <TouchableOpacity
              onPress={() => setSelectedAchievement(null)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedAchievement && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.achievementDetailHeader}>
                <View style={[styles.achievementIconLarge, { borderColor: selectedAchievement.color }]}>
                  <Ionicons 
                    name={selectedAchievement.icon} 
                    size={48} 
                    color={selectedAchievement.earned ? selectedAchievement.color : COLORS.gray400} 
                  />
                  {!selectedAchievement.earned && (
                    <View style={styles.lockOverlay}>
                      <Ionicons name="lock-closed-outline" size={24} color={COLORS.white} />
                    </View>
                  )}
                </View>
                
                <View style={styles.achievementDetailInfo}>
                  <Text style={[styles.achievementTitleLarge, !selectedAchievement.earned && styles.lockedText]}>
                    {selectedAchievement.title}
                  </Text>
                  <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(selectedAchievement.rarity) }]}>
                    <Text style={styles.rarityText}>{getRarityLabel(selectedAchievement.rarity)}</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>
                  {selectedAchievement.description}
                </Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Details</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Category:</Text>
                  <View style={styles.categoryBadge}>
                    <Ionicons name={getCategoryIcon(selectedAchievement.category)} size={14} color={COLORS.text} />
                    <Text style={styles.detailValue}>{selectedAchievement.category}</Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Points:</Text>
                  <View style={styles.pointsBadge}>
                    <Ionicons name="star-outline" size={14} color={COLORS.white} />
                    <Text style={styles.pointsText}>{selectedAchievement.points}</Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Rarity:</Text>
                  <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(selectedAchievement.rarity) }]}>
                    <Text style={styles.rarityText}>{getRarityLabel(selectedAchievement.rarity)}</Text>
                  </View>
                </View>
                
                {selectedAchievement.earned && selectedAchievement.earnedDate && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Earned:</Text>
                    <Text style={styles.detailValue}>
                      {selectedAchievement.earnedDate.toLocaleDateString()}
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={styles.statusSection}>
                <Text style={styles.statusTitle}>
                  {selectedAchievement.earned ? 'Achievement Unlocked!' : 'Locked Achievement'}
                </Text>
                <Text style={styles.statusText}>
                  {selectedAchievement.earned 
                    ? 'Congratulations on earning this achievement!' 
                    : 'Complete the requirements to unlock this achievement.'}
                </Text>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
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
    marginHorizontal: 4,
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
  progressSection: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 12,
    color: COLORS.gray600,
    alignSelf: 'flex-end',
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
  achievementsList: {
    marginBottom: 20,
    minHeight: 200,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  lockedAchievement: {
    opacity: 0.6,
  },
  achievementIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    position: 'relative',
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementInfo: {
    flex: 1,
  },
  achievementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  lockedText: {
    color: COLORS.gray500,
  },
  rarityBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  rarityText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  achievementDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  achievementMeta: {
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
  achievementDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  achievementIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    position: 'relative',
  },
  achievementDetailInfo: {
    flex: 1,
  },
  achievementTitleLarge: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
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
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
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
    color: COLORS.text,
    width: 80,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray200,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gold || COLORS.orange600,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pointsText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  statusSection: {
    padding: 16,
    backgroundColor: COLORS.gray100,
    borderRadius: 8,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    color: COLORS.gray600,
  },
});

export default AchievementsPage;