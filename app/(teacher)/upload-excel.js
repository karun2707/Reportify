import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { writeAsStringAsync } from 'expo-file-system/legacy';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import XLSX from 'xlsx';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

// Conditional import for expo-sharing to avoid bundling issues
let Sharing = null;

const loadSharingModule = async () => {
  if (!Sharing) {
    try {
      const module = await import('expo-sharing');
      Sharing = module;
    } catch (error) {
      console.warn('expo-sharing not available:', error.message);
      return null;
    }
  }
  return Sharing;
};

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

const UploadExcelPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserCourses, getCourseStudents, updatePerformance } = useData();
  
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedData, setParsedData] = useState([]);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadStats, setUploadStats] = useState({ success: 0, failed: 0 });

  // Load teacher's courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      if (auth.userId) {
        try {
          const teacherCourses = await getUserCourses(auth.userId);
          setCourses(teacherCourses);
          
          if (teacherCourses.length > 0) {
            setSelectedCourse(teacherCourses[0]);
          }
        } catch (error) {
          console.error('Error fetching courses:', error);
          Alert.alert('Error', 'Failed to load courses');
        }
      }
    };

    fetchCourses();
  }, [auth.userId]);

  // Function to generate and download Excel template
  const downloadExcelTemplate = async () => {
    try {
      // Define the required columns for the template
      const templateData = [
        {
          studentName: 'John Doe',
          rollNo: 'CS001',
          cat1: 85,
          cat2: 88,
          cat3: 90,
          assignment1: 92,
          assignment2: 87,
          quiz1: 80,
          quiz2: 85
        },
        {
          studentName: 'Jane Smith',
          rollNo: 'CS002',
          cat1: 78,
          cat2: 82,
          cat3: 85,
          assignment1: 88,
          assignment2: 80,
          quiz1: 75,
          quiz2: 82
        },
        {
          studentName: 'Bob Johnson',
          rollNo: 'CS003',
          cat1: 92,
          cat2: 89,
          cat3: 94,
          assignment1: 95,
          assignment2: 91,
          quiz1: 88,
          quiz2: 90
        }
      ];

      // Create a new workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(templateData);
      
      // Set column widths for better readability
      const colWidths = [
        { wch: 20 }, // studentName
        { wch: 12 }, // rollNo
        { wch: 8 },  // cat1
        { wch: 8 },  // cat2
        { wch: 8 },  // cat3
        { wch: 12 }, // assignment1
        { wch: 12 }, // assignment2
        { wch: 8 },  // quiz1
        { wch: 8 }   // quiz2
      ];
      ws['!cols'] = colWidths;
      
      // Add the worksheet to the workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Grade_Template');
      
      // Write the workbook to Base64 string directly
      const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
      
      // Handle different platforms for saving/downloading the file
      if (Platform.OS === 'web') {
        // For web, create a downloadable link
        const binaryData = atob(base64);
        const arrayBuffer = new ArrayBuffer(binaryData.length);
        const uint8Array = new Uint8Array(arrayBuffer);
        
        for (let i = 0; i < binaryData.length; i++) {
          uint8Array[i] = binaryData.charCodeAt(i);
        }
        
        const blob = new Blob([uint8Array], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Grade_Template.xlsx';
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);
      } else {
        // For mobile platforms, save to document directory and share
        const Sharing = await loadSharingModule();
        
        if (!Sharing) {
          Alert.alert(
            'Feature not available', 
            'The sharing feature is not available on this platform. Please save the file manually.'
          );
          return;
        }
        
        if (!FileSystem.documentDirectory) {
          Alert.alert('Error', 'Document directory is not available on this device.');
          console.error('Document directory is not available on this platform:', Platform.OS);
          return;
        }
        
        const fileName = 'Grade_Template.xlsx';
        const fileUri = `${FileSystem.documentDirectory}${fileName}`;
        
        // Write the file using the legacy function to avoid deprecation warning
        await writeAsStringAsync(fileUri, base64, { encoding: 'base64' });
        
        // Share the file
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            dialogTitle: 'Download Excel Template',
            UTI: 'com.microsoft.excel.xlsx'
          });
        } else {
          Alert.alert('Sharing not available', 'Cannot share the template on this device. The file has been saved locally.');
        }
      }
    } catch (error) {
      console.error('Error generating template:', error);
      Alert.alert('Error', 'Failed to generate Excel template. Please try again.');
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'],
        copyToCacheDirectory: true,
      });

      if (result.assets && result.assets[0]) {
        setSelectedFile(result.assets[0]);
        
        // Parse the Excel file
        parseExcelFile(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick file');
    }
  };

  const parseExcelFile = async (fileUri) => {
    try {
      // Read file as base64
      const fileBase64 = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Decode base64 to binary
      const binaryString = atob(fileBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Parse Excel file
      const workbook = XLSX.read(bytes, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      // Validate required columns
      if (jsonData.length === 0) {
        Alert.alert('Error', 'The selected file is empty');
        return;
      }

      const requiredColumns = ['studentName', 'rollNo', 'cat1', 'cat2', 'cat3', 'assignment1', 'assignment2', 'quiz1', 'quiz2'];
      const firstRow = jsonData[0];
      const missingColumns = requiredColumns.filter(col => !(col in firstRow));

      if (missingColumns.length > 0) {
        Alert.alert(
          'Warning', 
          `Missing required columns: ${missingColumns.join(', ')}.

Expected columns: studentName, rollNo, cat1, cat2, cat3, assignment1, assignment2, quiz1, quiz2.

The data might not upload correctly.`
        );
      }

      setParsedData(jsonData);
      setShowPreviewModal(true);
    } catch (error) {
      console.error('Error parsing Excel file:', error);
      Alert.alert('Error', 'Failed to parse the Excel file. Please make sure it has the correct format.');
    }
  };

  const validateAndPrepareData = () => {
    if (!selectedCourse) {
      Alert.alert('Error', 'Please select a course first');
      return null;
    }

    const validatedData = [];
    const errors = [];

    for (let i = 0; i < parsedData.length; i++) {
      const row = parsedData[i];
      
      // Check required fields
      if (!row.studentName || !row.rollNo) {
        errors.push(`Row ${i + 1}: Missing student name or roll number`);
        continue;
      }

      // Validate grade values
      const gradeFields = ['cat1', 'cat2', 'cat3', 'assignment1', 'assignment2', 'quiz1', 'quiz2'];
      const rowErrors = [];
      
      for (const field of gradeFields) {
        if (row[field] !== undefined && row[field] !== null && row[field] !== '') {
          const value = parseFloat(row[field]);
          if (isNaN(value) || value < 0 || value > 100) {
            rowErrors.push(`${field}: ${row[field]} (must be 0-100)`);
          }
        }
      }

      if (rowErrors.length > 0) {
        errors.push(`Row ${i + 1} (${row.studentName}): ${rowErrors.join(', ')}`);
        continue;
      }

      validatedData.push({
        ...row,
        cat1: row.cat1 !== undefined && row.cat1 !== null && row.cat1 !== '' ? parseFloat(row.cat1) : null,
        cat2: row.cat2 !== undefined && row.cat2 !== null && row.cat2 !== '' ? parseFloat(row.cat2) : null,
        cat3: row.cat3 !== undefined && row.cat3 !== null && row.cat3 !== '' ? parseFloat(row.cat3) : null,
        assignment1: row.assignment1 !== undefined && row.assignment1 !== null && row.assignment1 !== '' ? parseFloat(row.assignment1) : null,
        assignment2: row.assignment2 !== undefined && row.assignment2 !== null && row.assignment2 !== '' ? parseFloat(row.assignment2) : null,
        quiz1: row.quiz1 !== undefined && row.quiz1 !== null && row.quiz1 !== '' ? parseFloat(row.quiz1) : null,
        quiz2: row.quiz2 !== undefined && row.quiz2 !== null && row.quiz2 !== '' ? parseFloat(row.quiz2) : null,
      });
    }

    if (errors.length > 0) {
      Alert.alert(
        'Validation Errors', 
        'The following errors were found:\\n\\n' + errors.join('\\n') + '\\n\\nPlease fix these issues before uploading.',
        [{ text: 'OK' }]
      );
      return null;
    }

    return validatedData;
  };

  const uploadDataToServer = async () => {
    const validatedData = validateAndPrepareData();
    if (!validatedData) return;

    setShowProgressModal(true);
    setIsProcessing(true);
    setProgress(0);
    setUploadStats({ success: 0, failed: 0 });

    try {
      // Get all students in the selected course
      const courseStudents = await getCourseStudents(selectedCourse.id);
      
      let successCount = 0;
      let failCount = 0;

      for (let i = 0; i < validatedData.length; i++) {
        const rowData = validatedData[i];
        
        // Find the student by name or roll number
        const matchedStudent = courseStudents.find(
          student => 
            student.name.toLowerCase().includes(rowData.studentName.toLowerCase()) ||
            student.rollNo.toLowerCase() === rowData.rollNo.toString().toLowerCase()
        );

        if (!matchedStudent) {
          console.warn(`Student not found: ${rowData.studentName} (${rowData.rollNo})`);
          failCount++;
          setUploadStats({ success: successCount, failed: failCount });
          setProgress(((i + 1) / validatedData.length) * 100);
          continue;
        }

        try {
          // Prepare performance data
          const performanceData = {};
          const gradeFields = ['cat1', 'cat2', 'cat3', 'assignment1', 'assignment2', 'quiz1', 'quiz2'];
          
          gradeFields.forEach(field => {
            if (rowData[field] !== null && rowData[field] !== undefined) {
              performanceData[field] = rowData[field];
            }
          });

          // Update performance in the database
          await updatePerformance(matchedStudent.id, selectedCourse.id, performanceData);
          successCount++;
        } catch (error) {
          console.error(`Error updating performance for ${rowData.studentName}:`, error);
          failCount++;
        }

        setUploadStats({ success: successCount, failed: failCount });
        setProgress(((i + 1) / validatedData.length) * 100);
      }

      Alert.alert(
        'Upload Complete',
        'Successfully processed ' + validatedData.length + ' records.\\n\\nSuccessful: ' + successCount + '\\nFailed: ' + failCount,
        [{ text: 'OK', onPress: () => {
          setShowProgressModal(false);
          setIsProcessing(false);
          setSelectedFile(null);
          setParsedData([]);
        }}]
      );
    } catch (error) {
      console.error('Error during upload:', error);
      Alert.alert('Error', 'An error occurred during the upload process');
      setShowProgressModal(false);
      setIsProcessing(false);
    }
  };

  const renderTablePreview = () => {
    if (parsedData.length === 0) return null;

    const headers = Object.keys(parsedData[0]);
    const sampleRows = parsedData.slice(0, 5); // Show first 5 rows

    return (
      <View style={styles.previewContainer}>
        <Text style={styles.previewTitle}>Data Preview</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            {/* Table Header */}
            <View style={styles.previewHeader}>
              {headers.map((header, index) => (
                <View key={index} style={styles.previewCell}>
                  <Text style={styles.previewHeaderText}>{header}</Text>
                </View>
              ))}
            </View>

            {/* Table Rows */}
            {sampleRows.map((row, rowIndex) => (
              <View key={rowIndex} style={[styles.previewRow, rowIndex % 2 === 0 && styles.previewRowEven]}>
                {headers.map((header, colIndex) => (
                  <View key={colIndex} style={styles.previewCell}>
                    <Text style={styles.previewCellText}>{row[header] || '-'}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>

        {parsedData.length > 5 && (
          <Text style={styles.moreRecordsText}>
            + {parsedData.length - 5} more records
          </Text>
        )}

        <Text style={styles.recordCountText}>
          Total Records: {parsedData.length}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Upload Excel Data',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Course Selection */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Select Course</Text>
          <View style={styles.courseSelector}>
            <Text style={styles.selectorLabel}>Course:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.courseTabs}>
              {courses.map((course) => (
                <TouchableOpacity
                  key={course.id}
                  style={[
                    styles.courseTab,
                    selectedCourse?.id === course.id && styles.courseTabActive,
                  ]}
                  onPress={() => setSelectedCourse(course)}>
                  <Text
                    style={[
                      styles.courseTabText,
                      selectedCourse?.id === course.id && styles.courseTabTextActive,
                    ]}>
                    {course.code} - {course.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Upload Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Upload Excel File</Text>
          
          <View style={styles.uploadArea}>
            {!selectedFile ? (
              <TouchableOpacity style={styles.uploadButton} onPress={pickDocument}>
                <Ionicons name="cloud-upload-outline" size={48} color={COLORS.accent} />
                <Text style={styles.uploadButtonText}>Tap to Select Excel File</Text>
                <Text style={styles.uploadHint}>Supported formats: .xlsx, .xls, .csv</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.selectedFileContainer}>
                <View style={styles.fileInfo}>
                  <Ionicons name="document-text-outline" size={24} color={COLORS.primary} />
                  <View style={styles.fileTextContainer}>
                    <Text style={styles.fileName} numberOfLines={1}>{selectedFile.name}</Text>
                    <Text style={styles.fileSize}>{(selectedFile.size / 1024).toFixed(2)} KB</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.removeButton} onPress={() => {
                  setSelectedFile(null);
                  setParsedData([]);
                }}>
                  <Ionicons name="close" size={20} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            )}
          </View>

          {selectedFile && (
            <View style={styles.actionsContainer}>
              <TouchableOpacity style={styles.actionButton} onPress={() => setShowPreviewModal(true)}>
                <Ionicons name="eye-outline" size={20} color={COLORS.white} />
                <Text style={styles.actionButtonText}>Preview Data</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.actionButton, styles.uploadActionButton]} 
                onPress={uploadDataToServer}
                disabled={!selectedCourse}
              >
                <Ionicons name="cloud-upload" size={20} color={COLORS.white} />
                <Text style={styles.actionButtonText}>Upload to Server</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Instructions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Instructions</Text>
          <View style={styles.instructionsContainer}>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>1</Text>
              <Text style={styles.instructionText}>
                Prepare an Excel file with the following required columns:
              </Text>
            </View>
            <Text style={styles.columnList}>
              • studentName (Student Full Name)
• rollNo (Student Roll Number)
• cat1, cat2, cat3 (CAT scores)
• assignment1, assignment2 (Assignment scores)
• quiz1, quiz2 (Quiz scores)
            </Text>
            
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>2</Text>
              <Text style={styles.instructionText}>
                All grade values should be between 0 and 100
              </Text>
            </View>
            
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>3</Text>
              <Text style={styles.instructionText}>
                Students will be matched by name or roll number with existing course enrollment
              </Text>
            </View>
          </View>
        </View>

        {/* Download Template */}
        <TouchableOpacity style={styles.templateButton} onPress={downloadExcelTemplate}>
          <Ionicons name="download-outline" size={20} color={COLORS.white} />
          <Text style={styles.templateButtonText}>Download Excel Template</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Preview Modal */}
      <Modal
        visible={showPreviewModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPreviewModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Excel Data Preview</Text>
              <TouchableOpacity onPress={() => setShowPreviewModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {renderTablePreview()}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalSecondaryButton} 
                onPress={() => setShowPreviewModal(false)}
              >
                <Text style={styles.modalSecondaryButtonText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalPrimaryButton} 
                onPress={() => {
                  setShowPreviewModal(false);
                  uploadDataToServer();
                }}
              >
                <Text style={styles.modalPrimaryButtonText}>Upload Data</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Progress Modal */}
      <Modal
        visible={showProgressModal}
        animationType="none"
        transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.progressModalContent}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={styles.progressTitle}>Uploading Data...</Text>
            <Text style={styles.progressText}>
              Processing {progress.toFixed(1)}% ({uploadStats.success} successful, {uploadStats.failed} failed)
            </Text>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${progress}%` }]} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  courseSelector: {
    marginBottom: 12,
  },
  selectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 8,
  },
  courseTabs: {
    flexDirection: 'row',
  },
  courseTab: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  courseTabActive: {
    backgroundColor: COLORS.primary,
  },
  courseTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.gray600,
  },
  courseTabTextActive: {
    color: COLORS.white,
  },
  uploadArea: {
    alignItems: 'center',
    justifyContent: 'center',
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: COLORS.gray400,
    borderRadius: 12,
    paddingVertical: 40,
    marginBottom: 16,
  },
  uploadButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 12,
  },
  uploadHint: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 4,
  },
  selectedFileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.gray50,
    borderRadius: 8,
    padding: 12,
    width: '100%',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fileTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  fileSize: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  removeButton: {
    backgroundColor: COLORS.red600,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadActionButton: {
    backgroundColor: COLORS.accent,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  instructionsContainer: {
    gap: 8,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  instructionNumber: {
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
  },
  instructionText: {
    fontSize: 14,
    color: COLORS.gray700,
    flex: 1,
  },
  columnList: {
    fontSize: 12,
    color: COLORS.gray600,
    backgroundColor: COLORS.gray100,
    padding: 8,
    borderRadius: 8,
    marginLeft: 32,
  },
  templateButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.accent,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 16,
  },
  templateButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxWidth: 600,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  modalBody: {
    flex: 1,
    marginBottom: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  modalSecondaryButton: {
    flex: 1,
    backgroundColor: COLORS.gray200,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalSecondaryButtonText: {
    color: COLORS.gray700,
    fontSize: 16,
    fontWeight: '600',
  },
  modalPrimaryButton: {
    flex: 1,
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalPrimaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    marginBottom: 16,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: 12,
  },
  previewHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.gray100,
    borderRadius: 8,
    paddingVertical: 12,
  },
  previewRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  previewRowEven: {
    backgroundColor: COLORS.gray50,
  },
  previewCell: {
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  previewHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray700,
  },
  previewCellText: {
    fontSize: 12,
    color: COLORS.gray900,
  },
  moreRecordsText: {
    fontSize: 12,
    color: COLORS.gray600,
    textAlign: 'center',
    marginTop: 8,
  },
  recordCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: 8,
  },
  progressModalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '80%',
    maxWidth: 400,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray900,
    marginTop: 16,
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: COLORS.gray600,
    textAlign: 'center',
    marginBottom: 16,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: 4,
  },
});

export default UploadExcelPage;