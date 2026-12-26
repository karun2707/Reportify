import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const WellnessPage = () => {
  const [wellnessData, setWellnessData] = useState({
    mood: 0,
    stressLevel: 0,
    sleepHours: 0,
    exerciseMinutes: 0,
    waterIntake: 0,
    mindfulnessMinutes: 0
  });
  
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddEntryModal, setShowAddEntryModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [newEntry, setNewEntry] = useState({
    date: new Date(),
    mood: 3,
    stressLevel: 3,
    sleepHours: 7,
    exerciseMinutes: 30,
    waterIntake: 8,
    mindfulnessMinutes: 10,
    notes: ''
  });

  // Mock data for wellness entries
  const mockEntries = [
    {
      id: '1',
      date: new Date('2024-01-15'),
      mood: 4,
      stressLevel: 2,
      sleepHours: 8,
      exerciseMinutes: 45,
      waterIntake: 10,
      mindfulnessMinutes: 15,
      notes: 'Had a great day, felt productive'
    },
    {
      id: '2',
      date: new Date('2024-01-14'),
      mood: 3,
      stressLevel: 4,
      sleepHours: 6,
      exerciseMinutes: 20,
      waterIntake: 6,
      mindfulnessMinutes: 5,
      notes: 'Busy day with exams coming up'
    },
    {
      id: '3',
      date: new Date('2024-01-13'),
      mood: 5,
      stressLevel: 1,
      sleepHours: 9,
      exerciseMinutes: 60,
      waterIntake: 12,
      mindfulnessMinutes: 20,
      notes: 'Went for a hike, feeling refreshed'
    },
    {
      id: '4',
      date: new Date('2024-01-12'),
      mood: 2,
      stressLevel: 5,
      sleepHours: 5,
      exerciseMinutes: 0,
      waterIntake: 4,
      mindfulnessMinutes: 0,
      notes: 'Struggling with coursework pressure'
    },
    {
      id: '5',
      date: new Date('2024-01-11'),
      mood: 4,
      stressLevel: 3,
      sleepHours: 7,
      exerciseMinutes: 30,
      waterIntake: 8,
      mindfulnessMinutes: 10,
      notes: 'Balanced day, managed time well'
    }
  ];

  useEffect(() => {
    loadWellnessData();
  }, []);

  const loadWellnessData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setEntries(mockEntries);
      // Calculate average wellness data
      const avgMood = mockEntries.reduce((sum, entry) => sum + entry.mood, 0) / mockEntries.length;
      const avgStress = mockEntries.reduce((sum, entry) => sum + entry.stressLevel, 0) / mockEntries.length;
      const avgSleep = mockEntries.reduce((sum, entry) => sum + entry.sleepHours, 0) / mockEntries.length;
      const avgExercise = mockEntries.reduce((sum, entry) => sum + entry.exerciseMinutes, 0) / mockEntries.length;
      
      setWellnessData({
        mood: avgMood,
        stressLevel: avgStress,
        sleepHours: avgSleep,
        exerciseMinutes: avgExercise,
        waterIntake: 8, // default
        mindfulnessMinutes: 10 // default
      });
      
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWellnessData();
    setRefreshing(false);
  };

  const addEntry = async () => {
    if (!newEntry.date) {
      Alert.alert('Error', 'Please enter all required fields');
      return;
    }

    const entry = {
      id: (entries.length + 1).toString(),
      ...newEntry
    };

    setEntries([entry, ...entries]);
    setShowAddEntryModal(false);
    setNewEntry({
      date: new Date(),
      mood: 3,
      stressLevel: 3,
      sleepHours: 7,
      exerciseMinutes: 30,
      waterIntake: 8,
      mindfulnessMinutes: 10,
      notes: ''
    });
    
    // Recalculate averages
    const allEntries = [entry, ...mockEntries];
    const avgMood = allEntries.reduce((sum, ent) => sum + ent.mood, 0) / allEntries.length;
    const avgStress = allEntries.reduce((sum, ent) => sum + ent.stressLevel, 0) / allEntries.length;
    const avgSleep = allEntries.reduce((sum, ent) => sum + ent.sleepHours, 0) / allEntries.length;
    const avgExercise = allEntries.reduce((sum, ent) => sum + ent.exerciseMinutes, 0) / allEntries.length;
    
    setWellnessData({
      mood: avgMood,
      stressLevel: avgStress,
      sleepHours: avgSleep,
      exerciseMinutes: avgExercise,
      waterIntake: 8,
      mindfulnessMinutes: 10
    });
    
    Alert.alert('Success', 'Wellness entry added successfully');
  };

  const deleteEntry = (entryId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this wellness entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            const updatedEntries = entries.filter(entry => entry.id !== entryId);
            setEntries(updatedEntries);
            
            // Recalculate averages
            if (updatedEntries.length > 0) {
              const avgMood = updatedEntries.reduce((sum, entry) => sum + entry.mood, 0) / updatedEntries.length;
              const avgStress = updatedEntries.reduce((sum, entry) => sum + entry.stressLevel, 0) / updatedEntries.length;
              const avgSleep = updatedEntries.reduce((sum, entry) => sum + entry.sleepHours, 0) / updatedEntries.length;
              const avgExercise = updatedEntries.reduce((sum, entry) => sum + entry.exerciseMinutes, 0) / updatedEntries.length;
              
              setWellnessData({
                mood: avgMood,
                stressLevel: avgStress,
                sleepHours: avgSleep,
                exerciseMinutes: avgExercise,
                waterIntake: 8,
                mindfulnessMinutes: 10
              });
            } else {
              setWellnessData({
                mood: 0,
                stressLevel: 0,
                sleepHours: 0,
                exerciseMinutes: 0,
                waterIntake: 0,
                mindfulnessMinutes: 0
              });
            }
            
            Alert.alert('Success', 'Wellness entry deleted successfully');
          }
        }
      ]
    );
  };

  const getMoodEmoji = (mood) => {
    switch (mood) {
      case 1: return '😢'; // Very Sad
      case 2: return '😞'; // Sad
      case 3: return '😐'; // Neutral
      case 4: return '🙂'; // Happy
      case 5: return '😄'; // Very Happy
      default: return '😐';
    }
  };

  const getStressColor = (level) => {
    if (level <= 2) return COLORS.green600;
    if (level <= 3) return COLORS.yellow600;
    if (level <= 4) return COLORS.orange600;
    return COLORS.red600;
  };

  const EntryItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.entryItem}
      onPress={() => setSelectedEntry(item)}
    >
      <View style={styles.entryHeader}>
        <Text style={styles.entryDate}>{item.date.toLocaleDateString()}</Text>
        <View style={styles.entryMood}>
          <Text style={styles.moodEmoji}>{getMoodEmoji(item.mood)}</Text>
          <Text style={styles.moodText}>Mood: {item.mood}/5</Text>
        </View>
      </View>
      
      <View style={styles.entryStats}>
        <View style={styles.statItem}>
          <Ionicons name="bed-outline" size={16} color={COLORS.gray600} />
          <Text style={styles.statText}>{item.sleepHours}h</Text>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="fitness-outline" size={16} color={COLORS.gray600} />
          <Text style={styles.statText}>{item.exerciseMinutes}min</Text>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="water-outline" size={16} color={COLORS.gray600} />
          <Text style={styles.statText}>{item.waterIntake}</Text>
        </View>
        
        <View style={[styles.statItem, { borderRightWidth: 0 }]}>
          <Ionicons name="leaf-outline" size={16} color={COLORS.gray600} />
          <Text style={styles.statText}>{item.mindfulnessMinutes}min</Text>
        </View>
      </View>
      
      <View style={styles.stressLevel}>
        <Text style={styles.stressLabel}>Stress Level:</Text>
        <View style={[styles.stressBar, { backgroundColor: `${getStressColor(item.stressLevel)}20` }]}>
          <View style={[styles.stressFill, { backgroundColor: getStressColor(item.stressLevel), width: `${(item.stressLevel / 5) * 100}%` }]} />
        </View>
        <Text style={[styles.stressValue, { color: getStressColor(item.stressLevel) }]}>{item.stressLevel}/5</Text>
      </View>
      
      {item.notes && (
        <Text style={styles.entryNotes} numberOfLines={2}>
          {item.notes}
        </Text>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading wellness tracker...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wellness Tracker</Text>
        <Text style={styles.headerSubtitle}>Monitor your mental and physical health</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="happy-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{wellnessData.mood.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Avg Mood</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="bed-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>{wellnessData.sleepHours.toFixed(1)}h</Text>
            <Text style={styles.statLabel}>Avg Sleep</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="fitness-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>{wellnessData.exerciseMinutes.toFixed(0)}min</Text>
            <Text style={styles.statLabel}>Avg Exercise</Text>
          </View>
        </View>
      </View>

      {/* Wellness Indicators */}
      <View style={styles.indicatorsContainer}>
        <View style={styles.indicatorCard}>
          <Text style={styles.indicatorTitle}>Stress Level</Text>
          <View style={styles.indicatorValue}>
            <Text style={[styles.indicatorNumber, { color: getStressColor(wellnessData.stressLevel) }]}>
              {wellnessData.stressLevel.toFixed(1)}/5
            </Text>
            <Text style={styles.indicatorLabel}>
              {wellnessData.stressLevel <= 2 ? 'Low' : 
               wellnessData.stressLevel <= 3 ? 'Moderate' : 
               wellnessData.stressLevel <= 4 ? 'High' : 'Very High'}
            </Text>
          </View>
        </View>
        
        <View style={styles.indicatorCard}>
          <Text style={styles.indicatorTitle}>Hydration</Text>
          <View style={styles.indicatorValue}>
            <Text style={styles.indicatorNumber}>{wellnessData.waterIntake}</Text>
            <Text style={styles.indicatorLabel}>Glasses/day</Text>
          </View>
        </View>
        
        <View style={styles.indicatorCard}>
          <Text style={styles.indicatorTitle}>Mindfulness</Text>
          <View style={styles.indicatorValue}>
            <Text style={styles.indicatorNumber}>{wellnessData.mindfulnessMinutes.toFixed(0)}min</Text>
            <Text style={styles.indicatorLabel}>per day</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.addEntryButton]}
          onPress={() => setShowAddEntryModal(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.actionButtonText}>Add Entry</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.resourcesButton]}
          onPress={() => Alert.alert('Resources', 'Wellness resources would be displayed here')}
        >
          <Ionicons name="medical-outline" size={20} color="white" />
          <Text style={styles.actionButtonText}>Resources</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Entries */}
      <View style={styles.entriesHeader}>
        <Text style={styles.entriesTitle}>Recent Entries</Text>
        <Text style={styles.entriesCount}>{entries.length} entries</Text>
      </View>
      
      <FlatList
        data={entries}
        renderItem={({ item }) => <EntryItem item={item} />}
        keyExtractor={(item) => item.id}
        style={styles.entriesList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No wellness entries yet</Text>
            <Text style={styles.emptyStateSubtext}>Add your first entry to start tracking</Text>
          </View>
        }
      />

      {/* Add Entry Modal */}
      <Modal
        visible={showAddEntryModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Wellness Entry</Text>
            <TouchableOpacity
              onPress={() => {
                setShowAddEntryModal(false);
                setNewEntry({
                  date: new Date(),
                  mood: 3,
                  stressLevel: 3,
                  sleepHours: 7,
                  exerciseMinutes: 30,
                  waterIntake: 8,
                  mindfulnessMinutes: 10,
                  notes: ''
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.entryForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => {
                  // In a real app, you would use a date picker
                  Alert.alert('Date Picker', 'Date picker would appear here');
                }}
              >
                <Text style={styles.inputPlaceholder}>
                  {newEntry.date.toLocaleDateString()}
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mood (1-5)</Text>
              <View style={styles.ratingContainer}>
                {[1, 2, 3, 4, 5].map(level => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.ratingButton,
                      newEntry.mood === level && styles.ratingButtonSelected
                    ]}
                    onPress={() => setNewEntry({...newEntry, mood: level})}
                  >
                    <Text style={styles.ratingEmoji}>{getMoodEmoji(level)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.ratingText}>
                {newEntry.mood === 1 ? 'Very Sad' :
                 newEntry.mood === 2 ? 'Sad' :
                 newEntry.mood === 3 ? 'Neutral' :
                 newEntry.mood === 4 ? 'Happy' : 'Very Happy'}
              </Text>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Stress Level (1-5)</Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>Low</Text>
                <View style={styles.slider}>
                  {[1, 2, 3, 4, 5].map(level => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.sliderButton,
                        newEntry.stressLevel === level && styles.sliderButtonSelected
                      ]}
                      onPress={() => setNewEntry({...newEntry, stressLevel: level})}
                    >
                      <Text style={[
                        styles.sliderButtonText,
                        newEntry.stressLevel === level && styles.sliderButtonTextSelected
                      ]}>
                        {level}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.sliderLabel}>High</Text>
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Sleep Hours</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter sleep hours"
                value={newEntry.sleepHours.toString()}
                onChangeText={(text) => setNewEntry({...newEntry, sleepHours: parseFloat(text) || 0})}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Exercise Minutes</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter exercise minutes"
                value={newEntry.exerciseMinutes.toString()}
                onChangeText={(text) => setNewEntry({...newEntry, exerciseMinutes: parseInt(text) || 0})}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Water Intake (glasses)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter glasses of water"
                value={newEntry.waterIntake.toString()}
                onChangeText={(text) => setNewEntry({...newEntry, waterIntake: parseInt(text) || 0})}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mindfulness Minutes</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter mindfulness minutes"
                value={newEntry.mindfulnessMinutes.toString()}
                onChangeText={(text) => setNewEntry({...newEntry, mindfulnessMinutes: parseInt(text) || 0})}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Any additional notes..."
                multiline
                numberOfLines={4}
                value={newEntry.notes}
                onChangeText={(text) => setNewEntry({...newEntry, notes: text})}
              />
            </View>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.saveButton]}
              onPress={addEntry}
            >
              <Text style={styles.actionButtonText}>Add Entry</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Entry Detail Modal */}
      <Modal
        visible={!!selectedEntry}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Wellness Entry</Text>
            <TouchableOpacity
              onPress={() => setSelectedEntry(null)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedEntry && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.entryDetailHeader}>
                <Text style={styles.entryDetailDate}>{selectedEntry.date.toLocaleDateString()}</Text>
                <View style={styles.entryDetailMood}>
                  <Text style={styles.moodEmoji}>{getMoodEmoji(selectedEntry.mood)}</Text>
                  <Text style={styles.moodText}>Mood: {selectedEntry.mood}/5</Text>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Wellness Metrics</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Stress Level:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={[styles.detailValue, { color: getStressColor(selectedEntry.stressLevel) }]}>
                      {selectedEntry.stressLevel}/5
                    </Text>
                    <Text style={[styles.stressStatusLabel, { color: getStressColor(selectedEntry.stressLevel) }]}>
                      ({selectedEntry.stressLevel <= 2 ? 'Low' : 
                        selectedEntry.stressLevel <= 3 ? 'Moderate' : 
                        selectedEntry.stressLevel <= 4 ? 'High' : 'Very High'})
                    </Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Sleep Hours:</Text>
                  <Text style={styles.detailValue}>{selectedEntry.sleepHours} hours</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Exercise:</Text>
                  <Text style={styles.detailValue}>{selectedEntry.exerciseMinutes} minutes</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Water Intake:</Text>
                  <Text style={styles.detailValue}>{selectedEntry.waterIntake} glasses</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Mindfulness:</Text>
                  <Text style={styles.detailValue}>{selectedEntry.mindfulnessMinutes} minutes</Text>
                </View>
              </View>
              
              {selectedEntry.notes && (
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Notes</Text>
                  <Text style={styles.notesText}>{selectedEntry.notes}</Text>
                </View>
              )}
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteEntry(selectedEntry.id)}
                >
                  <Text style={styles.actionButtonText}>Delete Entry</Text>
                </TouchableOpacity>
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
  indicatorsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  indicatorCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  indicatorTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  indicatorValue: {
    alignItems: 'center',
  },
  indicatorNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  indicatorLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  addEntryButton: {
    backgroundColor: COLORS.primary,
  },
  resourcesButton: {
    backgroundColor: COLORS.secondary || COLORS.orange600,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  entriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  entriesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  entriesCount: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  entriesList: {
    flex: 1,
  },
  entryItem: {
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
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  entryDate: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  entryMood: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 20,
    marginRight: 4,
  },
  moodText: {
    fontSize: 14,
    color: COLORS.text,
  },
  entryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingRight: 20,
    borderRightWidth: 1,
    borderRightColor: COLORS.gray200,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: COLORS.gray200,
    paddingRight: 10,
    marginRight: 10,
  },
  statText: {
    fontSize: 12,
    color: COLORS.text,
    marginLeft: 4,
  },
  stressLevel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stressLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    width: 80,
  },
  stressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 8,
  },
  stressFill: {
    height: '100%',
    borderRadius: 3,
  },
  stressValue: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 30,
  },
  stressStatusLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  entryNotes: {
    fontSize: 14,
    color: COLORS.text,
    fontStyle: 'italic',
    marginTop: 8,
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
  entryForm: {
    flex: 1,
    padding: 16,
  },
  modalContent: {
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
  inputPlaceholder: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ratingButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingButtonSelected: {
    backgroundColor: COLORS.primary,
  },
  ratingEmoji: {
    fontSize: 24,
  },
  ratingText: {
    fontSize: 14,
    color: COLORS.text,
    textAlign: 'center',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  slider: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 10,
  },
  sliderButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderButtonSelected: {
    backgroundColor: COLORS.primary,
  },
  sliderButtonText: {
    fontSize: 14,
    color: COLORS.text,
  },
  sliderButtonTextSelected: {
    color: 'white',
  },
  sliderLabel: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  entryDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  entryDetailDate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  entryDetailMood: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailSection: {
    marginBottom: 20,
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
    color: COLORS.text,
    width: 100,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  notesText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: 16,
  },
  deleteButton: {
    backgroundColor: COLORS.red600,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    marginTop: 16,
  },
});

export default WellnessPage;