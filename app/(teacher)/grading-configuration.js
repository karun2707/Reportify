import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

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

const GradeScaleItem = ({ letter, minScore, maxScore, onEdit, onDelete }) => (
  <View style={styles.scaleItem}>
    <View style={styles.scaleInfo}>
      <Text style={styles.letterGrade}>{letter}</Text>
      <View style={styles.scoreRange}>
        <Text style={styles.scoreText}>{minScore}% - {maxScore}%</Text>
      </View>
    </View>
    <View style={styles.scaleActions}>
      <TouchableOpacity style={styles.editButton} onPress={onEdit}>
        <Ionicons name="create" size={16} color={COLORS.primary} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
        <Ionicons name="trash" size={16} color={COLORS.danger} />
      </TouchableOpacity>
    </View>
  </View>
);

const AssignmentCategory = ({ category, weight, onEdit, onDelete }) => (
  <View style={styles.categoryItem}>
    <View style={styles.categoryInfo}>
      <Text style={styles.categoryName}>{category}</Text>
      <Text style={styles.categoryWeight}>{weight}%</Text>
    </View>
    <View style={styles.categoryActions}>
      <TouchableOpacity style={styles.editButton} onPress={onEdit}>
        <Ionicons name="create" size={16} color={COLORS.primary} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
        <Ionicons name="trash" size={16} color={COLORS.danger} />
      </TouchableOpacity>
    </View>
  </View>
);

const GradingOption = ({ title, subtitle, enabled, onToggle }) => (
  <TouchableOpacity 
    style={styles.optionItem}
    onPress={() => onToggle(!enabled)}
  >
    <View style={styles.optionInfo}>
      <Text style={styles.optionTitle}>{title}</Text>
      <Text style={styles.optionSubtitle}>{subtitle}</Text>
    </View>
    <View style={[styles.toggle, enabled && styles.toggleEnabled]}>
      {enabled && <View style={styles.toggleThumb} />}
    </View>
  </TouchableOpacity>
);

export default function GradingConfigurationScreen() {
  const [gradeScale, setGradeScale] = useState([
    { id: '1', letter: 'A+', minScore: 97, maxScore: 100 },
    { id: '2', letter: 'A', minScore: 93, maxScore: 96 },
    { id: '3', letter: 'A-', minScore: 90, maxScore: 92 },
    { id: '4', letter: 'B+', minScore: 87, maxScore: 89 },
    { id: '5', letter: 'B', minScore: 83, maxScore: 86 },
    { id: '6', letter: 'B-', minScore: 80, maxScore: 82 },
    { id: '7', letter: 'C+', minScore: 77, maxScore: 79 },
    { id: '8', letter: 'C', minScore: 73, maxScore: 76 },
    { id: '9', letter: 'C-', minScore: 70, maxScore: 72 },
    { id: '10', letter: 'D', minScore: 60, maxScore: 69 },
    { id: '11', letter: 'F', minScore: 0, maxScore: 59 },
  ]);

  const [categories, setCategories] = useState([
    { id: '1', name: 'Tests', weight: 40 },
    { id: '2', name: 'Quizzes', weight: 20 },
    { id: '3', name: 'Homework', weight: 20 },
    { id: '4', name: 'Participation', weight: 20 },
  ]);

  const [options, setOptions] = useState({
    curvedGrades: false,
    extraCredit: true,
    rounding: true,
    plusMinusGrading: true,
    letterGradeOnly: false,
    showRanking: false,
    allowGradeAppeals: true,
    latePenalty: true,
    dropLowest: true,
  });

  const [editingScale, setEditingScale] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [showAddScale, setShowAddScale] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);

  const [newScale, setNewScale] = useState({ letter: '', minScore: '', maxScore: '' });
  const [newCategory, setNewCategory] = useState({ name: '', weight: '' });

  const handleAddScale = () => {
    if (!newScale.letter || !newScale.minScore || !newScale.maxScore) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const min = parseInt(newScale.minScore);
    const max = parseInt(newScale.maxScore);

    if (min >= max) {
      Alert.alert('Error', 'Minimum score must be less than maximum score');
      return;
    }

    const newId = (gradeScale.length + 1).toString();
    setGradeScale([...gradeScale, { id: newId, letter: newScale.letter, minScore: min, maxScore: max }]);
    setNewScale({ letter: '', minScore: '', maxScore: '' });
    setShowAddScale(false);
  };

  const handleEditScale = (scale) => {
    setEditingScale(scale);
    setNewScale({ letter: scale.letter, minScore: scale.minScore.toString(), maxScore: scale.maxScore.toString() });
    setShowAddScale(true);
  };

  const handleUpdateScale = () => {
    if (!newScale.letter || !newScale.minScore || !newScale.maxScore) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const min = parseInt(newScale.minScore);
    const max = parseInt(newScale.maxScore);

    if (min >= max) {
      Alert.alert('Error', 'Minimum score must be less than maximum score');
      return;
    }

    setGradeScale(gradeScale.map(s => 
      s.id === editingScale.id 
        ? { ...s, letter: newScale.letter, minScore: min, maxScore: max } 
        : s
    ));
    
    setNewScale({ letter: '', minScore: '', maxScore: '' });
    setEditingScale(null);
    setShowAddScale(false);
  };

  const handleDeleteScale = (id) => {
    if (gradeScale.length <= 1) {
      Alert.alert('Error', 'Cannot delete the last grade scale item');
      return;
    }
    setGradeScale(gradeScale.filter(s => s.id !== id));
  };

  const handleAddCategory = () => {
    if (!newCategory.name || !newCategory.weight) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const weight = parseInt(newCategory.weight);
    if (isNaN(weight) || weight <= 0 || weight > 100) {
      Alert.alert('Error', 'Weight must be between 1 and 100');
      return;
    }

    // Check if total weight exceeds 100%
    const totalWeight = categories.reduce((sum, cat) => sum + cat.weight, 0) + weight;
    if (totalWeight > 100) {
      Alert.alert('Error', 'Total weight cannot exceed 100%');
      return;
    }

    const newId = (categories.length + 1).toString();
    setCategories([...categories, { id: newId, name: newCategory.name, weight: weight }]);
    setNewCategory({ name: '', weight: '' });
    setShowAddCategory(false);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setNewCategory({ name: category.name, weight: category.weight.toString() });
    setShowAddCategory(true);
  };

  const handleUpdateCategory = () => {
    if (!newCategory.name || !newCategory.weight) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const weight = parseInt(newCategory.weight);
    if (isNaN(weight) || weight <= 0 || weight > 100) {
      Alert.alert('Error', 'Weight must be between 1 and 100');
      return;
    }

    // Calculate new total weight excluding the current category
    const currentCategoryWeight = categories.find(c => c.id === editingCategory.id)?.weight || 0;
    const otherWeights = categories
      .filter(c => c.id !== editingCategory.id)
      .reduce((sum, cat) => sum + cat.weight, 0);
    
    const totalWeight = otherWeights + weight;
    if (totalWeight > 100) {
      Alert.alert('Error', 'Total weight cannot exceed 100%');
      return;
    }

    setCategories(categories.map(c => 
      c.id === editingCategory.id 
        ? { ...c, name: newCategory.name, weight: weight } 
        : c
    ));
    
    setNewCategory({ name: '', weight: '' });
    setEditingCategory(null);
    setShowAddCategory(false);
  };

  const handleDeleteCategory = (id) => {
    if (categories.length <= 1) {
      Alert.alert('Error', 'Cannot delete the last category');
      return;
    }
    setCategories(categories.filter(c => c.id !== id));
  };

  const handleOptionToggle = (option) => {
    setOptions(prev => ({
      ...prev,
      [option]: !prev[option]
    }));
  };

  const handleResetToDefault = () => {
    Alert.alert(
      'Reset Grading Configuration',
      'Are you sure you want to reset all grading settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setGradeScale([
              { id: '1', letter: 'A+', minScore: 97, maxScore: 100 },
              { id: '2', letter: 'A', minScore: 93, maxScore: 96 },
              { id: '3', letter: 'A-', minScore: 90, maxScore: 92 },
              { id: '4', letter: 'B+', minScore: 87, maxScore: 89 },
              { id: '5', letter: 'B', minScore: 83, maxScore: 86 },
              { id: '6', letter: 'B-', minScore: 80, maxScore: 82 },
              { id: '7', letter: 'C+', minScore: 77, maxScore: 79 },
              { id: '8', letter: 'C', minScore: 73, maxScore: 76 },
              { id: '9', letter: 'C-', minScore: 70, maxScore: 72 },
              { id: '10', letter: 'D', minScore: 60, maxScore: 69 },
              { id: '11', letter: 'F', minScore: 0, maxScore: 59 },
            ]);
            setCategories([
              { id: '1', name: 'Tests', weight: 40 },
              { id: '2', name: 'Quizzes', weight: 20 },
              { id: '3', name: 'Homework', weight: 20 },
              { id: '4', name: 'Participation', weight: 20 },
            ]);
            setOptions({
              curvedGrades: false,
              extraCredit: true,
              rounding: true,
              plusMinusGrading: true,
              letterGradeOnly: false,
              showRanking: false,
              allowGradeAppeals: true,
              latePenalty: true,
              dropLowest: true,
            });
          }
        }
      ]
    );
  };

  const handleSaveChanges = () => {
    Alert.alert(
      'Settings Saved',
      'Your grading configuration has been updated successfully.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Grading Configuration</Text>
        <Text style={styles.headerSubtitle}>Configure your grading system and policies</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Grade Scale</Text>
        
        {gradeScale.map((scale) => (
          <GradeScaleItem
            key={scale.id}
            letter={scale.letter}
            minScore={scale.minScore}
            maxScore={scale.maxScore}
            onEdit={() => handleEditScale(scale)}
            onDelete={() => handleDeleteScale(scale.id)}
          />
        ))}
        
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            setShowAddScale(true);
            setEditingScale(null);
            setNewScale({ letter: '', minScore: '', maxScore: '' });
          }}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>Add Grade Scale</Text>
        </TouchableOpacity>
      </View>
      
      {showAddScale && (
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>{editingScale ? 'Edit Grade Scale' : 'Add New Grade Scale'}</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Letter Grade (e.g., A+)"
            value={newScale.letter}
            onChangeText={(text) => setNewScale({...newScale, letter: text})}
          />
          
          <View style={styles.rowInput}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Min Score"
              keyboardType="numeric"
              value={newScale.minScore}
              onChangeText={(text) => setNewScale({...newScale, minScore: text})}
            />
            
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Max Score"
              keyboardType="numeric"
              value={newScale.maxScore}
              onChangeText={(text) => setNewScale({...newScale, maxScore: text})}
            />
          </View>
          
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => {
                setShowAddScale(false);
                setEditingScale(null);
                setNewScale({ letter: '', minScore: '', maxScore: '' });
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.confirmButton}
              onPress={editingScale ? handleUpdateScale : handleAddScale}
            >
              <Text style={styles.confirmButtonText}>{editingScale ? 'Update' : 'Add'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Assignment Categories</Text>
        
        {categories.map((cat) => (
          <AssignmentCategory
            key={cat.id}
            category={cat.name}
            weight={cat.weight}
            onEdit={() => handleEditCategory(cat)}
            onDelete={() => handleDeleteCategory(cat.id)}
          />
        ))}
        
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            setShowAddCategory(true);
            setEditingCategory(null);
            setNewCategory({ name: '', weight: '' });
          }}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>Add Category</Text>
        </TouchableOpacity>
      </View>
      
      {showAddCategory && (
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>{editingCategory ? 'Edit Category' : 'Add New Category'}</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Category Name (e.g., Tests)"
            value={newCategory.name}
            onChangeText={(text) => setNewCategory({...newCategory, name: text})}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Weight (%)"
            keyboardType="numeric"
            value={newCategory.weight}
            onChangeText={(text) => setNewCategory({...newCategory, weight: text})}
          />
          
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => {
                setShowAddCategory(false);
                setEditingCategory(null);
                setNewCategory({ name: '', weight: '' });
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.confirmButton}
              onPress={editingCategory ? handleUpdateCategory : handleAddCategory}
            >
              <Text style={styles.confirmButtonText}>{editingCategory ? 'Update' : 'Add'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Grading Options</Text>
        
        <GradingOption
          title="Curve Grades"
          subtitle="Apply curve to adjust overall grades"
          enabled={options.curvedGrades}
          onToggle={() => handleOptionToggle('curvedGrades')}
        />
        
        <GradingOption
          title="Allow Extra Credit"
          subtitle="Enable extra credit assignments"
          enabled={options.extraCredit}
          onToggle={() => handleOptionToggle('extraCredit')}
        />
        
        <GradingOption
          title="Round Final Grades"
          subtitle="Round grades to nearest whole number"
          enabled={options.rounding}
          onToggle={() => handleOptionToggle('rounding')}
        />
        
        <GradingOption
          title="Plus/Minus Grading"
          subtitle="Use plus and minus modifiers (A+, B-, etc.)"
          enabled={options.plusMinusGrading}
          onToggle={() => handleOptionToggle('plusMinusGrading')}
        />
        
        <GradingOption
          title="Letter Grade Only"
          subtitle="Display only letter grades, not percentages"
          enabled={options.letterGradeOnly}
          onToggle={() => handleOptionToggle('letterGradeOnly')}
        />
        
        <GradingOption
          title="Show Class Ranking"
          subtitle="Display student ranking in class"
          enabled={options.showRanking}
          onToggle={() => handleOptionToggle('showRanking')}
        />
        
        <GradingOption
          title="Allow Grade Appeals"
          subtitle="Students can appeal grades"
          enabled={options.allowGradeAppeals}
          onToggle={() => handleOptionToggle('allowGradeAppeals')}
        />
        
        <GradingOption
          title="Late Assignment Penalty"
          subtitle="Apply penalties for late submissions"
          enabled={options.latePenalty}
          onToggle={() => handleOptionToggle('latePenalty')}
        />
        
        <GradingOption
          title="Drop Lowest Scores"
          subtitle="Automatically drop lowest assignment scores"
          enabled={options.dropLowest}
          onToggle={() => handleOptionToggle('dropLowest')}
        />
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.resetButton} onPress={handleResetToDefault}>
          <Ionicons name="refresh" size={20} color={COLORS.danger} />
          <Text style={styles.resetButtonText}>Reset to Default</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveChanges}>
          <Ionicons name="save" size={20} color={COLORS.white} />
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>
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
    marginBottom: 15,
  },
  scaleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  scaleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  letterGrade: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: 10,
  },
  scoreRange: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
  },
  scoreText: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  scaleActions: {
    flexDirection: 'row',
  },
  editButton: {
    padding: 5,
    marginRight: 10,
  },
  deleteButton: {
    padding: 5,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginRight: 10,
  },
  categoryWeight: {
    fontSize: 14,
    color: COLORS.gray600,
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 5,
  },
  categoryActions: {
    flexDirection: 'row',
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  toggle: {
    width: 40,
    height: 24,
    backgroundColor: COLORS.gray400,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  toggleEnabled: {
    backgroundColor: COLORS.primary,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    backgroundColor: COLORS.white,
    borderRadius: 10,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modal: {
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
    padding: 20,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray900,
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.gray900,
    marginBottom: 10,
    backgroundColor: COLORS.white,
  },
  rowInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  cancelButton: {
    backgroundColor: COLORS.gray200,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 0.45,
  },
  cancelButtonText: {
    color: COLORS.gray700,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 0.45,
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: COLORS.white,
    margin: 15,
    borderRadius: 10,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  resetButtonText: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});