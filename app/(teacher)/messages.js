import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import socketService from '../services/socketService';

const COLORS = {
  primary: '#374151',
  accent: '#f97316',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray400: '#94a3b8',
  gray600: '#475569',
  gray900: '#0f172a',
  white: '#ffffff',
  blue100: '#dbeafe',
  green100: '#dcfce7',
  green600: '#16a34a',
  orange100: '#ffedd5',
  purple100: '#f3e5f5',
  purple600: '#9c27b0',
};



const MessagesPage = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const { getUserMessages, sendMessage, addAnnouncement, getUserCourses, getCourseAnnouncements } = useData();
  
  const [activeTab, setActiveTab] = useState('messages');
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [messages, setMessages] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [courses, setCourses] = useState([]);
  
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [targetCourses, setTargetCourses] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (auth.userId) {
        try {
          // Load teacher's messages
          const teacherMessages = await getUserMessages(auth.userId);
          setMessages(teacherMessages);
          
          // Load teacher's courses
          const teacherCourses = await getUserCourses(auth.userId);
          setCourses(teacherCourses);
          
          // Load all announcements from teacher's courses
          const allAnnouncements = [];
          for (const course of teacherCourses) {
            const courseAnnouncements = await getCourseAnnouncements(course.id);
            allAnnouncements.push(...courseAnnouncements);
          }
          setAnnouncements(allAnnouncements);
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    };
    fetchData();
    
    // Connect to socket and listen for real-time messages
    if (auth.userId) {
      socketService.connect(auth.userId);
      
      // Listen for incoming messages
      socketService.onMessage((receivedMessage) => {
        console.log('Received message:', receivedMessage);
        // Update messages with the new message
        setMessages(prev => {
          // Check if message already exists
          const existingMsgIndex = prev.findIndex(msg => msg.id === receivedMessage.id);
          
          if (existingMsgIndex >= 0) {
            // Update existing message
            const updated = [...prev];
            updated[existingMsgIndex] = {
              ...updated[existingMsgIndex],
              read: false,
              time: receivedMessage.time || 'Just now'
            };
            return updated;
          } else {
            // Add new message
            return [receivedMessage, ...prev];
          }
        });
      });
    }
    
    // Cleanup function
    return () => {
      socketService.off('receive_message');
    };
  }, [auth.userId]);

  const handleMessagePress = (message) => {
    setSelectedMessage(message);
  };

  const handleSendMessage = async () => {
    if (!recipient || !subject || !message) {
      Alert.alert('Missing Information', 'Please fill in all fields');
      return;
    }
    
    try {
      // Create message object
      const messageObj = {
        id: `msg_${Date.now()}`,
        senderId: auth.userId,
        receiverId: recipient, // In production, this would be the student ID
        subject: subject,
        message: message,
        time: new Date().toISOString(),
        read: false,
      };
      
      // Send message using DataContext
      await sendMessage(messageObj);
      
      // Send message via socket for real-time delivery
      socketService.sendMessage({
        ...messageObj,
        room: recipient, // Send to specific student
        fromName: auth.user?.name || 'Teacher',
      });
      
      Alert.alert('Success', `Message sent to ${recipient}!\n\nSubject: ${subject}`);
      setRecipient('');
      setSubject('');
      setMessage('');
      setShowComposeModal(false);
      
      // Reload messages
      const teacherMessages = await getUserMessages(auth.userId);
      setMessages(teacherMessages);
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message');
    }
  };

  const handlePostAnnouncement = async () => {
    if (!announcementTitle || !announcementContent || !targetCourses) {
      Alert.alert('Missing Information', 'Please fill in all fields');
      return;
    }
    
    try {
      // Post announcement using DataContext
      // For now, post to first course (in production, allow multiple course selection)
      const courseId = courses[0]?.id;
      if (courseId) {
        await addAnnouncement({
          courseId: courseId,
          teacherId: auth.userId,
          title: announcementTitle,
          content: announcementContent,
          date: new Date().toISOString(),
        });
      }
      
      Alert.alert(
        'Success',
        `Announcement posted!\n\nTitle: ${announcementTitle}\nTarget Courses: ${targetCourses}`
      );
      setAnnouncementTitle('');
      setAnnouncementContent('');
      setTargetCourses('');
      setShowAnnouncementModal(false);
      
      // Reload announcements
      const allAnnouncements = [];
      for (const course of courses) {
        const courseAnnouncements = await getCourseAnnouncements(course.id);
        allAnnouncements.push(...courseAnnouncements);
      }
      setAnnouncements(allAnnouncements);
    } catch (error) {
      console.error('Error posting announcement:', error);
      Alert.alert('Error', 'Failed to post announcement');
    }
  };

  const renderMessages = () => (
    <>
      <View style={styles.statsRow}>
        <View style={styles.miniStat}>
          <Text style={styles.miniStatValue}>{messages.length}</Text>
          <Text style={styles.miniStatLabel}>Total</Text>
        </View>
        <View style={styles.miniStat}>
          <Text style={[styles.miniStatValue, { color: COLORS.accent }]}>
            {messages.filter((m) => !m.read).length}
          </Text>
          <Text style={styles.miniStatLabel}>Unread</Text>
        </View>
        <View style={styles.miniStat}>
          <Text style={[styles.miniStatValue, { color: COLORS.green600 }]}>
            {messages.filter((m) => m.read).length}
          </Text>
          <Text style={styles.miniStatLabel}>Read</Text>
        </View>
      </View>

      {messages.map((msg) => (
        <TouchableOpacity
          key={msg.id}
          style={[styles.messageCard, !msg.read && styles.messageCardUnread]}
          onPress={() => handleMessagePress(msg)}>
          <View style={styles.messageHeader}>
            <View style={styles.studentBadge}>
              <Ionicons name="person-outline" size={16} color={COLORS.primary} />
              <Text style={styles.studentName}>{msg.receiverId || 'Student'}</Text>
            </View>
            {!msg.read && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.messageSubject}>{msg.subject}</Text>
          <Text style={styles.messagePreview} numberOfLines={2}>
            {msg.message}
          </Text>
          <Text style={styles.messageTime}>{new Date(msg.time).toLocaleString()}</Text>
        </TouchableOpacity>
      ))}
    </>
  );

  const renderAnnouncements = () => (
    <>
      {announcements.map((announcement) => (
        <View key={announcement.id} style={styles.announcementCard}>
          <View style={styles.announcementHeader}>
            <Ionicons name="megaphone-outline" size={20} color={COLORS.purple600} />
            <Text style={styles.announcementTitle}>{announcement.title}</Text>
          </View>
          <Text style={styles.announcementContent}>{announcement.content}</Text>
          <View style={styles.announcementFooter}>
            <Text style={styles.announcementDate}>{new Date(announcement.date).toLocaleDateString()}</Text>
          </View>
        </View>
      ))}
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: 'Messages & Announcements',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'messages' && styles.tabActive]}
          onPress={() => setActiveTab('messages')}>
          <Ionicons
            name="chatbubbles-outline"
            size={20}
            color={activeTab === 'messages' ? COLORS.primary : COLORS.gray400}
          />
          <Text style={[styles.tabText, activeTab === 'messages' && styles.tabTextActive]}>
            Messages
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'announcements' && styles.tabActive]}
          onPress={() => setActiveTab('announcements')}>
          <Ionicons
            name="megaphone-outline"
            size={20}
            color={activeTab === 'announcements' ? COLORS.primary : COLORS.gray400}
          />
          <Text style={[styles.tabText, activeTab === 'announcements' && styles.tabTextActive]}>
            Announcements
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab === 'messages' && renderMessages()}
        {activeTab === 'announcements' && renderAnnouncements()}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          if (activeTab === 'messages') {
            setShowComposeModal(true);
          } else {
            setShowAnnouncementModal(true);
          }
        }}>
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>

      {/* Compose Message Modal */}
      <Modal
        visible={showComposeModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowComposeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Compose Message</Text>
              <TouchableOpacity onPress={() => setShowComposeModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Recipient (Student name or Roll No)"
              placeholderTextColor={COLORS.gray400}
              value={recipient}
              onChangeText={setRecipient}
            />
            <TextInput
              style={styles.input}
              placeholder="Subject"
              placeholderTextColor={COLORS.gray400}
              value={subject}
              onChangeText={setSubject}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Message"
              placeholderTextColor={COLORS.gray400}
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={6}
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
              <Ionicons name="send" size={20} color={COLORS.white} />
              <Text style={styles.sendButtonText}>Send Message</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Post Announcement Modal */}
      <Modal
        visible={showAnnouncementModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAnnouncementModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Post Announcement</Text>
              <TouchableOpacity onPress={() => setShowAnnouncementModal(false)}>
                <Ionicons name="close" size={28} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Title"
              placeholderTextColor={COLORS.gray400}
              value={announcementTitle}
              onChangeText={setAnnouncementTitle}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Content"
              placeholderTextColor={COLORS.gray400}
              value={announcementContent}
              onChangeText={setAnnouncementContent}
              multiline
              numberOfLines={6}
            />
            <TextInput
              style={styles.input}
              placeholder="Target Courses (e.g., BA19801, CB19841 or All Courses)"
              placeholderTextColor={COLORS.gray400}
              value={targetCourses}
              onChangeText={setTargetCourses}
            />
            <TouchableOpacity style={styles.sendButton} onPress={handlePostAnnouncement}>
              <Ionicons name="megaphone" size={20} color={COLORS.white} />
              <Text style={styles.sendButtonText}>Post Announcement</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.gray50 },
  tabContainer: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.gray200 },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '500', color: COLORS.gray600 },
  tabTextActive: { color: COLORS.primary, fontWeight: '600' },
  scrollContent: { padding: 16, paddingBottom: 80 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16, backgroundColor: COLORS.white, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: COLORS.gray100 },
  miniStat: { alignItems: 'center' },
  miniStatValue: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary },
  miniStatLabel: { fontSize: 12, color: COLORS.gray600, marginTop: 4 },
  messageCard: { backgroundColor: COLORS.white, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.gray200 },
  messageCardUnread: { borderLeftWidth: 4, borderLeftColor: COLORS.accent },
  messageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  studentBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.blue100, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  studentName: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.accent },
  studentRoll: { fontSize: 12, color: COLORS.gray600, marginBottom: 8 },
  messageSubject: { fontSize: 16, fontWeight: '600', color: COLORS.gray900, marginBottom: 6 },
  messagePreview: { fontSize: 14, color: COLORS.gray600, lineHeight: 20, marginBottom: 8 },
  messageTime: { fontSize: 12, color: COLORS.gray400 },
  announcementCard: { backgroundColor: COLORS.purple100, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.purple600 },
  announcementHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  announcementTitle: { fontSize: 16, fontWeight: '600', color: COLORS.purple600 },
  announcementContent: { fontSize: 14, color: COLORS.gray900, lineHeight: 20, marginBottom: 12 },
  announcementFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  courseTagsContainer: { flexDirection: 'row', gap: 6 },
  courseTag: { backgroundColor: COLORS.white, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  courseTagText: { fontSize: 12, fontWeight: '600', color: COLORS.purple600 },
  announcementDate: { fontSize: 12, color: COLORS.gray600 },
  fab: { position: 'absolute', bottom: 20, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: COLORS.gray200 },
  modalTitle: { fontSize: 20, fontWeight: '600', color: COLORS.gray900 },
  input: { backgroundColor: COLORS.gray50, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.gray200 },
  textArea: { height: 120, textAlignVertical: 'top' },
  sendButton: { flexDirection: 'row', backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 },
  sendButtonText: { color: COLORS.white, fontSize: 16, fontWeight: '600' },
});

export default MessagesPage;
