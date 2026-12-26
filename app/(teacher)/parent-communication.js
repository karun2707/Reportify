import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const ParentCommunication = () => {
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showConversationModal, setShowConversationModal] = useState(false);
  const [newMessage, setNewMessage] = useState({
    parentId: '',
    subject: '',
    content: '',
    urgency: 'normal'
  });
  const [selectedConversation, setSelectedConversation] = useState(null);

  // Mock data for conversations
  useEffect(() => {
    const mockConversations = [
      {
        id: '1',
        parentId: 'P001',
        parentName: 'Sarah Johnson',
        childName: 'Emma Johnson',
        lastMessage: 'Hi, could you please explain the homework?',
        timestamp: new Date(Date.now() - 3600000),
        unread: 2,
        status: 'active'
      },
      {
        id: '2',
        parentId: 'P002',
        parentName: 'Michael Chen',
        childName: 'Alex Chen',
        lastMessage: 'Thank you for the update!',
        timestamp: new Date(Date.now() - 86400000),
        unread: 0,
        status: 'active'
      },
      {
        id: '3',
        parentId: 'P003',
        parentName: 'Maria Rodriguez',
        childName: 'Sofia Rodriguez',
        lastMessage: 'Can we schedule a meeting?',
        timestamp: new Date(Date.now() - 172800000),
        unread: 1,
        status: 'pending'
      }
    ];
    
    const mockMessages = [
      {
        id: '1',
        conversationId: '1',
        sender: 'parent',
        senderName: 'Sarah Johnson',
        content: 'Hi, could you please explain the homework?',
        timestamp: new Date(Date.now() - 3600000),
        read: false
      },
      {
        id: '2',
        conversationId: '1',
        sender: 'teacher',
        senderName: 'You',
        content: 'Sure! The homework is on chapter 5 of the math textbook.',
        timestamp: new Date(Date.now() - 1800000),
        read: true
      }
    ];
    
    setConversations(mockConversations);
    setMessages(mockMessages);
    setLoading(false);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleSendMessage = () => {
    if (!newMessage.parentId || !newMessage.subject || !newMessage.content) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    // In a real app, this would send the message to the backend
    Alert.alert('Success', 'Message sent successfully!');
    setNewMessage({ parentId: '', subject: '', content: '', urgency: 'normal' });
    setShowMessageModal(false);
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high': return COLORS.red600;
      case 'medium': return COLORS.orange600;
      default: return COLORS.blue600;
    }
  };

  const ConversationItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.conversationItem}
      onPress={() => {
        setSelectedConversation(item);
        setShowConversationModal(true);
      }}
    >
      <View style={styles.avatar}>
        <Ionicons name="person-circle-outline" size={40} color={COLORS.blue600} />
      </View>
      
      <View style={styles.conversationInfo}>
        <View style={styles.conversationHeader}>
          <Text style={styles.parentName}>{item.parentName}</Text>
          <Text style={styles.childName}>Child: {item.childName}</Text>
        </View>
        
        <Text style={styles.lastMessage} numberOfLines={1}>{item.lastMessage}</Text>
        
        <View style={styles.conversationMeta}>
          <Text style={styles.timestamp}>
            {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          
          {item.unread > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unread}</Text>
            </View>
          )}
          
          <View style={[styles.statusBadge, { backgroundColor: item.status === 'active' ? COLORS.green600 : COLORS.orange600 }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const MessageItem = ({ item }) => (
    <View style={[styles.messageItem, item.sender === 'teacher' ? styles.teacherMessage : styles.parentMessage]}>
      <View style={styles.messageHeader}>
        <Text style={styles.senderName}>{item.senderName}</Text>
        <Text style={styles.messageTime}>
          {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      
      <Text style={styles.messageContent}>{item.content}</Text>
      
      {item.sender === 'teacher' && !item.read && (
        <View style={styles.readIndicator}>
          <Ionicons name="checkmark-outline" size={12} color={COLORS.gray600} />
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Parent Communication</Text>
        <TouchableOpacity 
          style={styles.newMessageButton}
          onPress={() => setShowMessageModal(true)}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={20} color={COLORS.white} />
          <Text style={styles.newMessageButtonText}>New Message</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ConversationItem item={item} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* New Message Modal */}
      <Modal
        visible={showMessageModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowMessageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send New Message</Text>
              <TouchableOpacity onPress={() => setShowMessageModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.input}
                placeholder="Parent ID"
                value={newMessage.parentId}
                onChangeText={(text) => setNewMessage({...newMessage, parentId: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Subject"
                value={newMessage.subject}
                onChangeText={(text) => setNewMessage({...newMessage, subject: text})}
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Message content"
                value={newMessage.content}
                onChangeText={(text) => setNewMessage({...newMessage, content: text})}
                multiline
                numberOfLines={4}
              />
              
              <View style={styles.urgencySelector}>
                <Text style={styles.label}>Urgency Level</Text>
                <View style={styles.urgencyOptions}>
                  {['low', 'normal', 'high'].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.urgencyOption,
                        newMessage.urgency === level && styles.selectedUrgencyOption
                      ]}
                      onPress={() => setNewMessage({...newMessage, urgency: level})}
                    >
                      <Text style={[
                        styles.urgencyText,
                        newMessage.urgency === level && styles.selectedUrgencyText
                      ]}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowMessageModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.sendButton}
                  onPress={handleSendMessage}
                >
                  <Text style={styles.sendButtonText}>Send</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Conversation Detail Modal */}
      <Modal
        visible={showConversationModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowConversationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.fullScreenModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedConversation?.parentName} - {selectedConversation?.childName}
              </Text>
              <TouchableOpacity onPress={() => setShowConversationModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.messagesContainer}>
              <FlatList
                data={messages.filter(msg => msg.conversationId === selectedConversation?.id)}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <MessageItem item={item} />}
                contentContainerStyle={styles.messagesList}
              />
            </View>
            
            <View style={styles.replyContainer}>
              <TextInput
                style={styles.replyInput}
                placeholder="Type your message..."
              />
              <TouchableOpacity style={styles.sendReplyButton}>
                <Ionicons name="send" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>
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
  newMessageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newMessageButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  conversationItem: {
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
    marginRight: 12,
  },
  conversationInfo: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  parentName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
  },
  childName: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  lastMessage: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 8,
  },
  conversationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timestamp: {
    fontSize: 12,
    color: COLORS.gray500,
    marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: COLORS.red600,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  unreadText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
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
  urgencySelector: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: COLORS.black,
  },
  urgencyOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  urgencyOption: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  selectedUrgencyOption: {
    backgroundColor: COLORS.blue600,
    borderColor: COLORS.blue600,
  },
  urgencyText: {
    color: COLORS.gray700,
    fontSize: 14,
  },
  selectedUrgencyText: {
    color: COLORS.white,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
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
  sendButton: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.blue600,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonText: {
    color: COLORS.white,
    fontWeight: '500',
  },
  messagesContainer: {
    flex: 1,
    padding: 16,
  },
  messagesList: {
    paddingBottom: 16,
  },
  messageItem: {
    backgroundColor: COLORS.gray100,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    maxWidth: '80%',
  },
  teacherMessage: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.blue100,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.blue600,
  },
  parentMessage: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    borderRightWidth: 3,
    borderRightColor: COLORS.green600,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  senderName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.black,
  },
  messageTime: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  messageContent: {
    fontSize: 14,
    color: COLORS.black,
    lineHeight: 20,
  },
  readIndicator: {
    position: 'absolute',
    right: 4,
    bottom: 4,
  },
  replyContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    backgroundColor: COLORS.white,
  },
  replyInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 20,
    padding: 12,
    paddingHorizontal: 16,
    marginRight: 8,
    fontSize: 16,
  },
  sendReplyButton: {
    backgroundColor: COLORS.blue600,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ParentCommunication;