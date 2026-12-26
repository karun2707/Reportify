import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const AssessmentBuilder = () => {
  const [assessments, setAssessments] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentAssessment, setCurrentAssessment] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [activeTab, setActiveTab] = useState('assessments');
  const [filter, setFilter] = useState('all');

  // Mock data for assessments and templates
  useEffect(() => {
    const mockAssessments = [
      {
        id: '1',
        title: 'Algebra II Midterm Exam',
        subject: 'Mathematics',
        gradeLevel: '10th Grade',
        type: 'exam',
        duration: 90,
        totalPoints: 100,
        dueDate: new Date(Date.now() + 86400000 * 7),
        assignedDate: new Date(Date.now()),
        status: 'draft',
        questions: [
          {
            id: 'q1',
            type: 'multiple-choice',
            question: 'What is the solution to the equation 2x + 5 = 15?',
            options: ['x = 5', 'x = 10', 'x = 7.5', 'x = 0'],
            correctAnswer: 'x = 5',
            points: 5
          },
          {
            id: 'q2',
            type: 'short-answer',
            question: 'Explain the quadratic formula and when to use it.',
            points: 10
          }
        ],
        instructions: 'Complete all questions. Show your work for full credit.',
        createdDate: new Date(Date.now() - 86400000),
        lastModified: new Date(Date.now())
      },
      {
        id: '2',
        title: 'Biology Cell Structure Quiz',
        subject: 'Science',
        gradeLevel: '9th Grade',
        type: 'quiz',
        duration: 45,
        totalPoints: 50,
        dueDate: new Date(Date.now() + 86400000 * 3),
        assignedDate: new Date(Date.now()),
        status: 'published',
        questions: [
          {
            id: 'q1',
            type: 'multiple-choice',
            question: 'Which organelle is responsible for producing energy in the cell?',
            options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Endoplasmic Reticulum'],
            correctAnswer: 'Mitochondria',
            points: 5
          }
        ],
        instructions: 'Answer all questions based on the material covered in class.',
        createdDate: new Date(Date.now() - 172800000),
        lastModified: new Date(Date.now())
      },
      {
        id: '3',
        title: 'History Essay Assignment',
        subject: 'Social Studies',
        gradeLevel: '11th Grade',
        type: 'essay',
        duration: 1440, // 24 hours
        totalPoints: 75,
        dueDate: new Date(Date.now() + 86400000 * 14),
        assignedDate: new Date(Date.now()),
        status: 'published',
        questions: [
          {
            id: 'q1',
            type: 'essay',
            question: 'Analyze the causes and effects of the American Civil War.',
            points: 75
          }
        ],
        instructions: 'Write a 5-paragraph essay with proper citations.',
        createdDate: new Date(Date.now() - 259200000),
        lastModified: new Date(Date.now())
      }
    ];

    const mockTemplates = [
      {
        id: 't1',
        name: 'Multiple Choice Quiz Template',
        subject: 'General',
        questionCount: 10,
        totalPoints: 50,
        description: 'Standard multiple choice quiz with 10 questions worth 5 points each.'
      },
      {
        id: 't2',
        name: 'Essay Assignment Template',
        subject: 'General',
        questionCount: 1,
        totalPoints: 100,
        description: 'Single essay question assignment with detailed instructions.'
      },
      {
        id: 't3',
        name: 'Math Problem Set Template',
        subject: 'Mathematics',
        questionCount: 15,
        totalPoints: 75,
        description: 'Mixed problem set with multiple choice and short answer questions.'
      }
    ];

    setAssessments(mockAssessments);
    setTemplates(mockTemplates);
    setLoading(false);
    
    // Initialize currentAssessment and currentQuestion with proper defaults
    setCurrentAssessment({
      title: '',
      subject: '',
      gradeLevel: '',
      type: 'quiz',
      duration: 60,
      totalPoints: 0,
      dueDate: new Date(Date.now() + 86400000 * 7),
      assignedDate: new Date(Date.now()),
      status: 'draft',
      questions: [],
      instructions: '',
      createdDate: new Date(),
      lastModified: new Date()
    });
    
    setCurrentQuestion({
      type: 'multiple-choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      points: 5
    });
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const filteredAssessments = assessments.filter(assessment => {
    if (filter === 'all') return true;
    return assessment.status === filter;
  });

  const filteredTemplates = templates.filter(template => {
    if (filter === 'all') return true;
    return template.subject.toLowerCase().includes(filter.toLowerCase());
  });

  const handleCreateAssessment = () => {
    if (!currentAssessment || !currentAssessment.title || !currentAssessment.subject) {
      Alert.alert('Error', 'Please enter title and subject');
      return;
    }

    // In a real app, this would create the assessment in the backend
    Alert.alert('Success', 'Assessment created successfully!');
    setShowCreateModal(false);
    setCurrentAssessment({
      title: '',
      subject: '',
      gradeLevel: '',
      type: 'quiz',
      duration: 60,
      totalPoints: 0,
      dueDate: new Date(Date.now() + 86400000 * 7),
      assignedDate: new Date(Date.now()),
      status: 'draft',
      questions: [],
      instructions: '',
      createdDate: new Date(),
      lastModified: new Date()
    });
  };

  const addQuestion = () => {
    if (!currentQuestion || !currentQuestion.question || !currentQuestion.type) {
      Alert.alert('Error', 'Please enter question and select type');
      return;
    }

    const updatedQuestions = [...(currentAssessment?.questions || [])];
    updatedQuestions.push({
      ...currentQuestion,
      id: Date.now().toString()
    });
    
    setCurrentAssessment({
      ...currentAssessment,
      questions: updatedQuestions,
      totalPoints: updatedQuestions.reduce((sum, q) => sum + (q.points || 0), 0)
    });
    
    setCurrentQuestion({
      type: 'multiple-choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      points: 5
    });
  };

  const updateQuestion = (questionId, updatedQuestion) => {
    if (!currentAssessment || !currentAssessment.questions) return;
    
    const updatedQuestions = currentAssessment.questions.map(q => 
      q.id === questionId ? { ...q, ...updatedQuestion } : q
    );
    
    setCurrentAssessment({
      ...currentAssessment,
      questions: updatedQuestions,
      totalPoints: updatedQuestions.reduce((sum, q) => sum + (q.points || 0), 0)
    });
  };

  const deleteQuestion = (questionId) => {
    if (!currentAssessment || !currentAssessment.questions) return;
    
    const updatedQuestions = currentAssessment.questions.filter(q => q.id !== questionId);
    setCurrentAssessment({
      ...currentAssessment,
      questions: updatedQuestions,
      totalPoints: updatedQuestions.reduce((sum, q) => sum + (q.points || 0), 0)
    });
  };

  const publishAssessment = (assessmentId) => {
    setAssessments(prev => prev.map(ass => 
      ass.id === assessmentId ? { ...ass, status: 'published' } : ass
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft':
        return COLORS.gray600;
      case 'published':
        return COLORS.green600;
      case 'in-progress':
        return COLORS.orange600;
      case 'completed':
        return COLORS.blue600;
      default:
        return COLORS.gray600;
    }
  };

  const AssessmentItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.assessmentItem}
      onPress={() => {
        setCurrentAssessment(item);
        setShowAssessmentModal(true);
      }}
    >
      <View style={styles.assessmentHeader}>
        <Text style={styles.assessmentTitle}>{item.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20`, borderColor: getStatusColor(item.status) }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
        </View>
      </View>
      
      <Text style={styles.assessmentSubject}>{item.subject} • {item.gradeLevel}</Text>
      <Text style={styles.assessmentType}>{item.type.charAt(0).toUpperCase() + item.type.slice(1)}</Text>
      
      <View style={styles.assessmentMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.duration} min</Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="star-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.totalPoints} pts</Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="list-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.questions.length} questions</Text>
        </View>
      </View>
      
      <View style={styles.dueDate}>
        <Ionicons name="calendar-outline" size={14} color={COLORS.gray600} />
        <Text style={styles.dueDateText}>Due: {item.dueDate.toLocaleDateString()}</Text>
      </View>
    </TouchableOpacity>
  );

  const QuestionItem = ({ question }) => (
    <View style={styles.questionItem}>
      <View style={styles.questionHeader}>
        <Text style={styles.questionType}>{question.type}</Text>
        <Text style={styles.questionPoints}>{question.points} pts</Text>
      </View>
      
      <Text style={styles.questionText}>{question.question}</Text>
      
      {question.options && (
        <View style={styles.optionsContainer}>
          {question.options.map((option, index) => (
            <View key={index} style={styles.optionItem}>
              <Text style={styles.optionText}>{String.fromCharCode(65 + index)}. {option}</Text>
              {option === question.correctAnswer && (
                <Ionicons name="checkmark-circle" size={16} color={COLORS.green600} />
              )}
            </View>
          ))}
        </View>
      )}
      
      <View style={styles.questionActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            setCurrentQuestion(question);
            // Open edit question modal
          }}
        >
          <Ionicons name="create-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteQuestion(question.id)}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const TemplateItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.templateItem}
      onPress={() => Alert.alert('Use Template', `Using template: ${item.name}`)}
    >
      <View style={styles.templateHeader}>
        <Text style={styles.templateName}>{item.name}</Text>
        <Ionicons name="chevron-forward-outline" size={20} color={COLORS.gray600} />
      </View>
      
      <Text style={styles.templateSubject}>{item.subject}</Text>
      <Text style={styles.templateDescription}>{item.description}</Text>
      
      <View style={styles.templateMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="list-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.questionCount} questions</Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="star-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.totalPoints} pts</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {activeTab === 'assessments' ? 'Assessment Builder' : 'Templates'}
        </Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            if (activeTab === 'assessments') {
              setCurrentAssessment({
                title: '',
                subject: '',
                gradeLevel: '',
                type: 'quiz',
                duration: 60,
                totalPoints: 0,
                dueDate: new Date(Date.now() + 86400000 * 7),
                assignedDate: new Date(Date.now()),
                status: 'draft',
                questions: [],
                instructions: '',
                createdDate: new Date(),
                lastModified: new Date()
              });
              setCurrentQuestion({
                type: 'multiple-choice',
                question: '',
                options: ['', '', '', ''],
                correctAnswer: '',
                points: 5
              });
              setShowCreateModal(true);
            } else {
              setShowTemplateModal(true);
            }
          }}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>
            {activeTab === 'assessments' ? 'New Assessment' : 'New Template'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'assessments' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('assessments')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'assessments' && styles.activeTabText
          ]}>
            Assessments
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{assessments.length}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'templates' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('templates')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'templates' && styles.activeTabText
          ]}>
            Templates
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{templates.length}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'draft', 'published', 'in-progress', 'completed'].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                filter === status && styles.activeFilterButton
              ]}
              onPress={() => setFilter(status)}
            >
              <Text style={[
                styles.filterText,
                filter === status && styles.activeFilterText
              ]}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {activeTab === 'assessments' ? (
        <FlatList
          data={filteredAssessments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <AssessmentItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          data={filteredTemplates}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TemplateItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Assessment Details Modal */}
      <Modal
        visible={showAssessmentModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAssessmentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentAssessment?.title}</Text>
              <TouchableOpacity onPress={() => setShowAssessmentModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.assessmentDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Subject:</Text>
                  <Text style={styles.detailValue}>{currentAssessment?.subject}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Grade Level:</Text>
                  <Text style={styles.detailValue}>{currentAssessment?.gradeLevel}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type:</Text>
                  <Text style={styles.detailValue}>{currentAssessment?.type}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Duration:</Text>
                  <Text style={styles.detailValue}>{currentAssessment?.duration} minutes</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total Points:</Text>
                  <Text style={styles.detailValue}>{currentAssessment?.totalPoints}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={[styles.detailValue, { color: getStatusColor(currentAssessment?.status) }]}>
                    {currentAssessment?.status}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Due Date:</Text>
                  <Text style={styles.detailValue}>
                    {currentAssessment?.dueDate.toLocaleDateString()}
                  </Text>
                </View>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Instructions</Text>
                <Text style={styles.instructionsText}>
                  {currentAssessment?.instructions || 'No instructions provided.'}
                </Text>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Questions ({currentAssessment?.questions.length})</Text>
                {currentAssessment?.questions && Array.isArray(currentAssessment.questions) ? 
                  currentAssessment.questions.map((question) => (
                    <QuestionItem key={question.id} question={question} />
                  ))
                : null}
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => {
                    setShowAssessmentModal(false);
                    // Open edit form
                  }}
                >
                  <Ionicons name="create-outline" size={20} color={COLORS.white} />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                
                {currentAssessment?.status === 'draft' && (
                  <TouchableOpacity
                    style={styles.publishButton}
                    onPress={() => publishAssessment(currentAssessment.id)}
                  >
                    <Ionicons name="send-outline" size={20} color={COLORS.white} />
                    <Text style={styles.actionButtonText}>Publish</Text>
                  </TouchableOpacity>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Create Assessment Modal */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.fullScreenModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Assessment</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.input}
                placeholder="Assessment Title"
                value={currentAssessment?.title || ''}
                onChangeText={(text) => setCurrentAssessment({...currentAssessment, title: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Subject"
                value={currentAssessment?.subject || ''}
                onChangeText={(text) => setCurrentAssessment({...currentAssessment, subject: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Grade Level"
                value={currentAssessment?.gradeLevel || ''}
                onChangeText={(text) => setCurrentAssessment({...currentAssessment, gradeLevel: text})}
              />
              
              <View style={styles.rowInputContainer}>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>Type:</Text>
                  <View style={styles.picker}>
                    {['quiz', 'exam', 'homework', 'project', 'essay'].map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.pickerOption,
                          currentAssessment?.type === type && styles.selectedPickerOption
                        ]}
                        onPress={() => setCurrentAssessment({...currentAssessment, type})}
                      >
                        <Text style={[
                          styles.pickerText,
                          currentAssessment?.type === type && styles.selectedPickerText
                        ]}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                
                <View style={styles.halfInput}>
                  <Text style={styles.label}>Duration (minutes):</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Duration"
                    value={(currentAssessment?.duration !== undefined && currentAssessment?.duration !== null) ? currentAssessment.duration.toString() : '60'}
                    onChangeText={(text) => setCurrentAssessment({...currentAssessment, duration: parseInt(text) || 60})}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              <View style={styles.datePicker}>
                <Text style={styles.label}>Due Date:</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => {}}
                >
                  <Text style={styles.dateText}>
                    {(currentAssessment?.dueDate && typeof currentAssessment.dueDate.toLocaleDateString === 'function') ? currentAssessment.dueDate.toLocaleDateString() : 'Select date'}
                  </Text>
                  <Ionicons name="calendar-outline" size={20} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Instructions"
                value={currentAssessment?.instructions || ''}
                onChangeText={(text) => setCurrentAssessment({...currentAssessment, instructions: text})}
                multiline
                numberOfLines={4}
              />
              
              <Text style={styles.sectionTitle}>Questions</Text>
              
              {currentAssessment?.questions.map((question) => (
                <QuestionItem key={question.id} question={question} />
              ))}
              
              <View style={styles.questionForm}>
                <Text style={styles.sectionTitle}>Add New Question</Text>
                
                <View style={styles.rowInputContainer}>
                  <View style={styles.halfInput}>
                    <Text style={styles.label}>Question Type:</Text>
                    <View style={styles.picker}>
                      {['multiple-choice', 'short-answer', 'essay', 'true-false'].map((type) => (
                        <TouchableOpacity
                          key={type}
                          style={[
                            styles.pickerOption,
                            currentQuestion?.type === type && styles.selectedPickerOption
                          ]}
                          onPress={() => setCurrentQuestion({...currentQuestion, type})}
                        >
                          <Text style={[
                            styles.pickerText,
                            currentQuestion?.type === type && styles.selectedPickerText
                          ]}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                  
                  <View style={styles.halfInput}>
                    <Text style={styles.label}>Points:</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Points"
                      value={(currentQuestion?.points !== undefined && currentQuestion?.points !== null) ? currentQuestion.points.toString() : '5'}
                      onChangeText={(text) => setCurrentQuestion({...currentQuestion, points: parseInt(text) || 5})}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
                
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Question Text"
                  value={currentQuestion?.question || ''}
                  onChangeText={(text) => setCurrentQuestion({...currentQuestion, question: text})}
                  multiline
                  numberOfLines={3}
                />
                
                {(currentQuestion?.type === 'multiple-choice' || currentQuestion?.type === 'true-false') && (
                  <View style={styles.optionsForm}>
                    <Text style={styles.label}>Options:</Text>
                    {currentQuestion?.options && Array.isArray(currentQuestion.options) ? 
                      currentQuestion.options.map((option, index) => (
                        <View key={index} style={styles.optionRow}>
                          <TextInput
                            style={[styles.input, styles.optionInput]}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            value={option}
                            onChangeText={(text) => {
                              const newOptions = [...(currentQuestion.options || [])];
                              newOptions[index] = text;
                              setCurrentQuestion({...currentQuestion, options: newOptions});
                            }}
                          />
                          
                          <TouchableOpacity
                            style={styles.correctButton}
                            onPress={() => setCurrentQuestion({...currentQuestion, correctAnswer: option})}
                          >
                            <Ionicons 
                              name={currentQuestion.correctAnswer === option ? "radio-button-on" : "radio-button-off"} 
                              size={20} 
                              color={COLORS.blue600} 
                            />
                          </TouchableOpacity>
                        </View>
                      ))
                    : null}
                  </View>
                )}
                
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={addQuestion}
                >
                  <Ionicons name="add" size={20} color={COLORS.white} />
                  <Text style={styles.addButtonText}>Add Question</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowCreateModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleCreateAssessment}
                >
                  <Text style={styles.saveButtonText}>Save Assessment</Text>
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
  listContent: {
    padding: 16,
  },
  assessmentItem: {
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
  assessmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  assessmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  assessmentSubject: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  assessmentType: {
    fontSize: 12,
    color: COLORS.blue600,
    marginBottom: 8,
  },
  assessmentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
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
  dueDate: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dueDateText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
  },
  templateItem: {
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
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
  },
  templateSubject: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  templateDescription: {
    fontSize: 14,
    color: COLORS.gray700,
    marginBottom: 8,
  },
  templateMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  questionItem: {
    backgroundColor: COLORS.gray50,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionType: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.blue600,
  },
  questionPoints: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.gray700,
  },
  questionText: {
    fontSize: 14,
    color: COLORS.black,
    marginBottom: 8,
  },
  optionsContainer: {
    marginBottom: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: COLORS.white,
    borderRadius: 6,
    marginBottom: 4,
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.black,
  },
  questionActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editButton: {
    backgroundColor: COLORS.blue600,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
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
  assessmentDetails: {
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailLabel: {
    fontWeight: '500',
    color: COLORS.black,
    width: 100,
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
  instructionsText: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  actionButtonText: {
    color: COLORS.white,
    marginLeft: 8,
    fontWeight: '500',
  },
  publishButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.green600,
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  rowInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 0.48,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.black,
    marginBottom: 8,
  },
  picker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pickerOption: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedPickerOption: {
    backgroundColor: COLORS.blue600,
  },
  pickerText: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  selectedPickerText: {
    color: COLORS.white,
  },
  datePicker: {
    marginBottom: 16,
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    backgroundColor: COLORS.white,
  },
  dateText: {
    fontSize: 16,
    color: COLORS.black,
  },
  questionForm: {
    backgroundColor: COLORS.gray100,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  optionsForm: {
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionInput: {
    flex: 1,
    marginRight: 8,
  },
  correctButton: {
    padding: 8,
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
  saveButton: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.blue600,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  saveButtonText: {
    color: COLORS.white,
    fontWeight: '500',
  },
});

export default AssessmentBuilder;