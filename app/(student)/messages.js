import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Image,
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

// --- Colors based on the design ---
const COLORS = {
    primary: '#3B82F6', // blue-500
    secondary: '#1E40AF', // blue-800
    accent: '#EFF6FF', // blue-50
    gray50: '#f9fafb',
    gray100: '#f3f4f6',
    gray200: '#e5e7eb',
    gray300: '#d1d5db',
    gray400: '#9ca3af',
    gray500: '#6b7280',
    gray600: '#4b5563',
    gray700: '#374151', // Slightly different from HTML, using Tailwind defaults
    gray900: '#111827',
    white: '#ffffff',
    red500: '#ef4444',
    blue100: '#dbeafe', // For unread background
    blue700: '#1d4ed8',
    yellow400: '#facc15',
};

// Real messages from DataContext

const MessagesScreen = () => {
    const router = useRouter();
    const { auth } = useAuth();
    const { getUserMessages, getUserCourses, sendMessage, loading } = useData();
    
    const [filter, setFilter] = useState('All'); // All, Unread, Starred
    const [searchQuery, setSearchQuery] = useState('');
    const [isComposeVisible, setComposeVisible] = useState(false);
    const [composeTo, setComposeTo] = useState('');
    const [composeSubject, setComposeSubject] = useState('');
    const [composeMessage, setComposeMessage] = useState('');
    const [selectedThread, setSelectedThread] = useState(null);
    const [showThreadModal, setShowThreadModal] = useState(false);
    const [threadReply, setThreadReply] = useState('');
    const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
    const [searchFilters, setSearchFilters] = useState({
        category: 'all',
        hasAttachment: false,
        priority: 'all',
        dateRange: 'all'
    });
    const [conversations, setConversations] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            if (!loading && auth.userId) {
                try {
                    const messages = await getUserMessages(auth.userId);
                    const courses = await getUserCourses(auth.userId);
                    
                    // Build conversations from messages
                    const convList = messages.map((msg, index) => {
                        // Find sender info
                        const isFromTeacher = msg.from !== auth.userId;
                        const senderName = isFromTeacher ? msg.fromName : 'Me';
                        
                        // Safe content handling with fallback
                        const content = msg.content || 'No content';
                        const preview = content.length > 50 ? content.substring(0, 50) + '...' : content;
                        
                        return {
                            id: msg.id,
                            name: senderName,
                            avatar: isFromTeacher ? 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg' : auth.userData?.photo,
                            subject: msg.subject || 'No subject',
                            preview: preview,
                            time: msg.timestamp || '1h',
                            unread: !msg.read,
                            starred: false,
                            priority: 'normal',
                            hasAttachment: false,
                            category: 'academic',
                            thread: [
                                { id: msg.id, sender: senderName, message: content, timestamp: msg.timestamp, isMe: !isFromTeacher }
                            ]
                        };
                    });
                    
                    setConversations(convList);
                } catch (error) {
                    console.error('Error fetching messages:', error);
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
                // Update conversations with the new message
                setConversations(prev => {
                    // Check if conversation already exists
                    const existingConvIndex = prev.findIndex(conv => conv.id === receivedMessage.id);
                    
                    if (existingConvIndex >= 0) {
                        // Update existing conversation
                        const updated = [...prev];
                        updated[existingConvIndex] = {
                            ...updated[existingConvIndex],
                            preview: receivedMessage.content?.substring(0, 50) + '...',
                            time: receivedMessage.timestamp || 'Just now',
                            unread: true,
                            thread: [
                                ...updated[existingConvIndex].thread,
                                { 
                                    id: receivedMessage.id, 
                                    sender: receivedMessage.fromName || 'Teacher', 
                                    message: receivedMessage.content, 
                                    timestamp: receivedMessage.timestamp || 'Just now', 
                                    isMe: false 
                                }
                            ]
                        };
                        return updated;
                    } else {
                        // Create new conversation
                        const newConv = {
                            id: receivedMessage.id,
                            name: receivedMessage.fromName || 'Teacher',
                            avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
                            subject: receivedMessage.subject || 'New Message',
                            preview: receivedMessage.content?.substring(0, 50) + '...',
                            time: receivedMessage.timestamp || 'Just now',
                            unread: true,
                            starred: false,
                            priority: 'normal',
                            hasAttachment: false,
                            category: 'academic',
                            thread: [
                                { 
                                    id: receivedMessage.id, 
                                    sender: receivedMessage.fromName || 'Teacher', 
                                    message: receivedMessage.content, 
                                    timestamp: receivedMessage.timestamp || 'Just now', 
                                    isMe: false 
                                }
                            ]
                        };
                        return [newConv, ...prev];
                    }
                });
            });
        }
        
        // Cleanup function
        return () => {
            socketService.off('receive_message');
        };
    }, [loading, auth.userId]);

    const handleConversationPress = (conv) => {
        setSelectedThread(conv);
        setShowThreadModal(true);
    };

    const handleThreadReply = () => {
        if (!threadReply.trim()) {
            Alert.alert('Error', 'Please enter a message');
            return;
        }
        Alert.alert('Success', 'Reply sent successfully!');
        setThreadReply('');
    };

    const handleMarkAsRead = (convId) => {
        Alert.alert('Success', 'Marked as read');
    };

    const handleMarkAsUnread = (convId) => {
        Alert.alert('Success', 'Marked as unread');
    };

    const handleArchive = (convId) => {
        Alert.alert('Success', 'Conversation archived');
    };

    const handleDelete = (convId) => {
        Alert.alert(
            'Confirm Delete',
            'Are you sure you want to delete this conversation?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => Alert.alert('Deleted', 'Conversation deleted') }
            ]
        );
    };

    const handleToggleStar = (convId) => {
        Alert.alert('Success', 'Star toggled');
    };

    const handleReply = (conv) => {
        setComposeTo(conv.email || conv.name);
        setComposeSubject(`Re: ${conv.subject}`);
        setComposeVisible(true);
    };

    const handleViewMessage = (conv) => {
        Alert.alert(
            conv.subject,
            `From: ${conv.name}
Time: ${conv.time}

Message Content:
${conv.preview}...

This is a sample message. In a full implementation, this would show the complete message thread.`,
            [{ text: 'OK' }]
        );
    };

    const handleSendMessage = async () => {
        if (!composeTo || !composeSubject || !composeMessage) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        
        try {
            // Send message via DataContext
            const newMessage = {
                id: `msg_${Date.now()}`,
                from: auth.userId,
                fromName: auth.userData?.name || 'Student',
                to: 't1', // Default to first teacher for demo
                subject: composeSubject,
                content: composeMessage,
                timestamp: new Date().toLocaleString(),
                read: false,
            };
            
            await sendMessage(newMessage);
            
            // Send message via socket for real-time delivery
            socketService.sendMessage({
                ...newMessage,
                room: 'teachers', // Send to all teachers
                senderId: auth.userId,
                receiverId: 'teachers', // Target all teachers
            });
            
            Alert.alert(
                'Success',
                'Your message has been sent successfully!',
                [{
                    text: 'OK',
                    onPress: async () => {
                        setComposeVisible(false);
                        setComposeTo('');
                        setComposeSubject('');
                        setComposeMessage('');
                        
                        // Reload messages
                        const messages = await getUserMessages(auth.userId);
                        const courses = await getUserCourses(auth.userId);
                        const convList = messages.map((msg) => {
                            const isFromTeacher = msg.from !== auth.userId;
                            const senderName = isFromTeacher ? msg.fromName : 'Me';
                            
                            // Safe content handling with fallback
                            const content = msg.content || 'No content';
                            const preview = content.length > 50 ? content.substring(0, 50) + '...' : content;
                            
                            return {
                                id: msg.id,
                                name: senderName,
                                avatar: isFromTeacher ? 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg' : auth.userData?.photo,
                                subject: msg.subject || 'No subject',
                                preview: preview,
                                time: msg.timestamp || '1h',
                                unread: !msg.read,
                                starred: false,
                                priority: 'normal',
                                hasAttachment: false,
                                category: 'academic',
                                thread: [
                                    { id: msg.id, sender: senderName, message: content, timestamp: msg.timestamp, isMe: !isFromTeacher }
                                ]
                            };
                        });
                        setConversations(convList);
                    }
                }]
            );
        } catch (error) {
            console.error('Error sending message:', error);
            Alert.alert('Error', 'Failed to send message');
        }
    };

    // Filter logic with advanced search
    const filteredConversations = conversations.filter(conv => {
        const matchesFilter = (
            filter === 'All' ||
            (filter === 'Unread' && conv.unread) ||
            (filter === 'Starred' && conv.starred) ||
            (filter === 'Priority' && conv.priority === 'high')
        );
        
        // Safe search with null checks
        const name = conv.name || '';
        const subject = conv.subject || '';
        const preview = conv.preview || '';
        const query = searchQuery.toLowerCase();
        
        const matchesSearch = (
            name.toLowerCase().includes(query) ||
            subject.toLowerCase().includes(query) ||
            preview.toLowerCase().includes(query)
        );
        
        const matchesAdvancedFilters = (
            (searchFilters.category === 'all' || conv.category === searchFilters.category) &&
            (!searchFilters.hasAttachment || conv.hasAttachment) &&
            (searchFilters.priority === 'all' || conv.priority === searchFilters.priority)
        );
        return matchesFilter && matchesSearch && matchesAdvancedFilters;
    });

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header Title is set in _layout.js */}
            <Stack.Screen options={{ title: 'Messages' }} />

            {/* Search Bar */}
            <View style={styles.searchSection}>
                <View style={styles.searchWrapper}>
                    <Ionicons name="search-outline" size={20} color={COLORS.gray400} style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search messages..."
                        placeholderTextColor={COLORS.gray400}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    <TouchableOpacity 
                        style={styles.advancedSearchButton}
                        onPress={() => setShowAdvancedSearch(true)}>
                        <Ionicons name="options-outline" size={20} color={COLORS.primary} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterTabs}>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'All' && styles.filterButtonActive]}
                    onPress={() => setFilter('All')}>
                    <Text style={[styles.filterText, filter === 'All' && styles.filterTextActive]}>All</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'Priority' && styles.filterButtonActive]}
                    onPress={() => setFilter('Priority')}>
                    <Ionicons name="flag" size={14} color={filter === 'Priority' ? COLORS.blue700 : COLORS.gray600} />
                    <Text style={[styles.filterText, filter === 'Priority' && styles.filterTextActive]}>Priority</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'Unread' && styles.filterButtonActive]}
                    onPress={() => setFilter('Unread')}>
                    <Text style={[styles.filterText, filter === 'Unread' && styles.filterTextActive]}>Unread</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'Starred' && styles.filterButtonActive]}
                    onPress={() => setFilter('Starred')}>
                    <Ionicons name="star" size={14} color={filter === 'Starred' ? COLORS.blue700 : COLORS.gray600} />
                    <Text style={[styles.filterText, filter === 'Starred' && styles.filterTextActive]}>Starred</Text>
                </TouchableOpacity>
            </View>

            {/* Conversation List */}
            <ScrollView style={styles.listContainer}>
                {filteredConversations.map((conv) => (
                    <View key={conv.id} style={styles.conversationWrapper}>
                        <TouchableOpacity
                            style={[styles.conversationItem, conv.unread && styles.unreadBackground]}
                            onPress={() => handleConversationPress(conv)}
                        >
                            <Image source={{ uri: conv.avatar }} style={styles.avatar} />
                            <View style={styles.conversationContent}>
                                <View style={styles.conversationHeader}>
                                    <View style={styles.nameRow}>
                                        {conv.priority === 'high' && (
                                            <Ionicons name="flag" size={14} color={COLORS.red500} style={{ marginRight: 4 }} />
                                        )}
                                        <Text style={[styles.senderName, conv.unread && styles.senderNameUnread]} numberOfLines={1}>
                                            {conv.name}
                                        </Text>
                                    </View>
                                    <View style={styles.metaContainer}>
                                        {conv.starred && <Ionicons name="star" size={12} color={COLORS.yellow400} style={{ marginRight: 4 }} />}
                                        {conv.hasAttachment && <Ionicons name="attach" size={12} color={COLORS.gray400} style={{ marginRight: 4 }} />}
                                        <Text style={styles.timestamp}>{conv.time}</Text>
                                        {conv.unread && <View style={styles.unreadDot} />}
                                    </View>
                                </View>
                                <Text style={[styles.subject, conv.unread && styles.subjectUnread]} numberOfLines={1}>
                                    {conv.subject}
                                </Text>
                                <Text style={styles.preview} numberOfLines={1}>
                                    {conv.preview}
                                </Text>
                            </View>
                        </TouchableOpacity>
                        {/* Quick Actions */}
                        <View style={styles.quickActionsRow}>
                            <TouchableOpacity 
                                style={styles.quickActionBtn}
                                onPress={() => handleMarkAsRead(conv.id)}>
                                <Ionicons name="mail-open-outline" size={16} color={COLORS.primary} />
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.quickActionBtn}
                                onPress={() => handleToggleStar(conv.id)}>
                                <Ionicons name={conv.starred ? "star" : "star-outline"} size={16} color={COLORS.yellow400} />
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.quickActionBtn}
                                onPress={() => handleArchive(conv.id)}>
                                <Ionicons name="archive-outline" size={16} color={COLORS.gray600} />
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.quickActionBtn}
                                onPress={() => handleDelete(conv.id)}>
                                <Ionicons name="trash-outline" size={16} color={COLORS.red500} />
                            </TouchableOpacity>
                        </View>
                    </View>
                ))}
            </ScrollView>

            {/* Floating Compose Button */}
            <TouchableOpacity style={styles.fab} onPress={() => setComposeVisible(true)}>
                <Ionicons name="add" size={30} color={COLORS.white} />
            </TouchableOpacity>

            {/* Compose Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={isComposeVisible}
                onRequestClose={() => setComposeVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>New Message</Text>
                            <TouchableOpacity onPress={() => setComposeVisible(false)}>
                                <Ionicons name="close" size={24} color={COLORS.gray500} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.composeForm}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>To:</Text>
                                <TextInput
                                    style={styles.composeInput}
                                    placeholder="Recipient email or name"
                                    placeholderTextColor={COLORS.gray400}
                                    value={composeTo}
                                    onChangeText={setComposeTo}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Subject:</Text>
                                <TextInput
                                    style={styles.composeInput}
                                    placeholder="Message subject"
                                    placeholderTextColor={COLORS.gray400}
                                    value={composeSubject}
                                    onChangeText={setComposeSubject}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Message:</Text>
                                <TextInput
                                    style={[styles.composeInput, styles.messageInput]}
                                    placeholder="Type your message here..."
                                    placeholderTextColor={COLORS.gray400}
                                    multiline
                                    numberOfLines={8}
                                    textAlignVertical="top"
                                    value={composeMessage}
                                    onChangeText={setComposeMessage}
                                />
                            </View>
                        </ScrollView>
                        <View style={styles.composeActions}>
                            <TouchableOpacity 
                                style={styles.sendButton} 
                                onPress={handleSendMessage}>
                                <Ionicons name="send" size={20} color={COLORS.white} />
                                <Text style={styles.sendButtonText}>Send Message</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.draftButton}
                                onPress={() => {
                                    Alert.alert('Draft Saved', 'Your message has been saved as draft.');
                                    setComposeVisible(false);
                                }}>
                                <Text style={styles.draftButtonText}>Save as Draft</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* NEW: Thread View Modal */}
            <Modal
                animationType="slide"
                transparent={false}
                visible={showThreadModal}
                onRequestClose={() => setShowThreadModal(false)}
            >
                <SafeAreaView style={styles.threadModalContainer}>
                    <View style={styles.threadHeader}>
                        <TouchableOpacity onPress={() => setShowThreadModal(false)}>
                            <Ionicons name="arrow-back" size={24} color={COLORS.gray900} />
                        </TouchableOpacity>
                        <Text style={styles.threadTitle}>{selectedThread?.subject}</Text>
                        <TouchableOpacity onPress={() => handleToggleStar(selectedThread?.id)}>
                            <Ionicons 
                                name={selectedThread?.starred ? "star" : "star-outline"} 
                                size={24} 
                                color={COLORS.yellow400} 
                            />
                        </TouchableOpacity>
                    </View>
                    
                    <ScrollView style={styles.threadMessages}>
                        {selectedThread?.thread.map((msg) => (
                            <View 
                                key={msg.id} 
                                style={[styles.threadMessage, msg.isMe && styles.threadMessageMe]}>
                                <View style={styles.messageHeader}>
                                    <Text style={styles.messageSender}>{msg.sender}</Text>
                                    <Text style={styles.messageTimestamp}>{msg.timestamp}</Text>
                                </View>
                                <Text style={styles.messageText}>{msg.message}</Text>
                            </View>
                        ))}
                    </ScrollView>

                    <View style={styles.threadReplyBox}>
                        <TextInput
                            style={styles.replyInput}
                            placeholder="Type your reply..."
                            placeholderTextColor={COLORS.gray400}
                            multiline
                            value={threadReply}
                            onChangeText={setThreadReply}
                        />
                        <TouchableOpacity 
                            style={styles.replyButton}
                            onPress={handleThreadReply}>
                            <Ionicons name="send" size={20} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </Modal>

            {/* NEW: Advanced Search Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={showAdvancedSearch}
                onRequestClose={() => setShowAdvancedSearch(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Advanced Search</Text>
                            <TouchableOpacity onPress={() => setShowAdvancedSearch(false)}>
                                <Ionicons name="close" size={24} color={COLORS.gray500} />
                            </TouchableOpacity>
                        </View>
                        
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>Category</Text>
                            <View style={styles.filterOptions}>
                                {['all', 'academic', 'administrative'].map((cat) => (
                                    <TouchableOpacity
                                        key={cat}
                                        style={[styles.filterOption, searchFilters.category === cat && styles.filterOptionActive]}
                                        onPress={() => setSearchFilters({...searchFilters, category: cat})}>
                                        <Text style={[styles.filterOptionText, searchFilters.category === cat && styles.filterOptionTextActive]}>
                                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>Priority</Text>
                            <View style={styles.filterOptions}>
                                {['all', 'high', 'normal', 'low'].map((pri) => (
                                    <TouchableOpacity
                                        key={pri}
                                        style={[styles.filterOption, searchFilters.priority === pri && styles.filterOptionActive]}
                                        onPress={() => setSearchFilters({...searchFilters, priority: pri})}>
                                        <Text style={[styles.filterOptionText, searchFilters.priority === pri && styles.filterOptionTextActive]}>
                                            {pri.charAt(0).toUpperCase() + pri.slice(1)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <TouchableOpacity 
                            style={styles.filterToggle}
                            onPress={() => setSearchFilters({...searchFilters, hasAttachment: !searchFilters.hasAttachment})}>
                            <Text style={styles.filterToggleText}>Has Attachment</Text>
                            <Ionicons 
                                name={searchFilters.hasAttachment ? "checkbox" : "square-outline"} 
                                size={24} 
                                color={COLORS.primary} 
                            />
                        </TouchableOpacity>

                        <View style={styles.filterActions}>
                            <TouchableOpacity 
                                style={styles.applyButton}
                                onPress={() => {
                                    setShowAdvancedSearch(false);
                                    Alert.alert('Filters Applied', 'Search filters have been applied');
                                }}>
                                <Text style={styles.applyButtonText}>Apply Filters</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.clearButton}
                                onPress={() => setSearchFilters({ category: 'all', hasAttachment: false, priority: 'all', dateRange: 'all' })}>
                                <Text style={styles.clearButtonText}>Clear All</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Bottom Navigation is handled by layout */}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.white, // Main background is white
    },
    searchSection: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray200,
    },
    searchWrapper: {
        position: 'relative',
        justifyContent: 'center',
    },
    searchIcon: {
        position: 'absolute',
        left: 12,
        zIndex: 1,
    },
    searchInput: {
        width: '100%',
        paddingLeft: 40,
        paddingRight: 50, // Space for advanced search button
        paddingVertical: 10, // py-2.5
        borderWidth: 1,
        borderColor: COLORS.gray300,
        borderRadius: 8, // rounded-lg
        backgroundColor: COLORS.gray50, // Slightly different background
        fontSize: 16,
    },
    advancedSearchButton: {
        position: 'absolute',
        right: 12,
        padding: 4,
    },
    filterTabs: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray200,
        gap: 4, // space-x-1
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 12, // px-3
        paddingVertical: 7, // py-1.5
        borderRadius: 999, // rounded-full
        backgroundColor: COLORS.white, // Default
    },
    filterButtonActive: {
        backgroundColor: COLORS.blue100, // bg-blue-100
    },
    filterText: {
        fontSize: 14, // text-sm
        fontWeight: '500', // font-medium
        color: COLORS.gray600,
    },
    filterTextActive: {
        color: COLORS.blue700, // text-blue-700
    },
    listContainer: {
        flex: 1, // Take remaining space
        backgroundColor: COLORS.white,
    },
    conversationWrapper: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray200,
    },
    conversationItem: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray200,
        padding: 16, // p-4
        flexDirection: 'row',
        alignItems: 'flex-start', // items-start
        gap: 12, // space-x-3
    },
    unreadBackground: {
        backgroundColor: COLORS.blue50, // bg-blue-50
    },
    avatar: {
        width: 48, // w-12
        height: 48, // h-12
        borderRadius: 24, // rounded-full
    },
    conversationContent: {
        flex: 1, // flex-1
        minWidth: 0, // min-w-0 for truncation
    },
    conversationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    senderName: {
        fontSize: 14, // text-sm
        fontWeight: '500', // font-medium
        color: COLORS.gray700,
        flexShrink: 1, // Allow shrinking
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    senderNameUnread: {
        fontWeight: '600', // font-semibold
        color: COLORS.gray900,
    },
    metaContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8, // space-x-2
    },
    timestamp: {
        fontSize: 12, // text-xs
        color: COLORS.gray500,
    },
    unreadDot: {
        width: 8, // w-2
        height: 8, // h-2
        backgroundColor: COLORS.primary, // bg-blue-500
        borderRadius: 4, // rounded-full
    },
    subject: {
        fontSize: 14, // text-sm
        color: COLORS.gray900,
        fontWeight: '500', // font-medium in HTML for unread
        marginTop: 2, // Small gap
    },
    subjectUnread: {
        fontWeight: '600', // font-semibold
    },
    preview: {
        fontSize: 14, // text-sm
        color: COLORS.gray500, // text-gray-600 in HTML, using 500 for consistency
        marginTop: 2,
    },
    fab: {
        position: 'absolute',
        bottom: 80, // Adjust to be above bottom nav (60 height + 20 margin)
        right: 24, // right-6
        width: 56, // w-14
        height: 56, // h-14
        // bg-gradient-to-r from-blue-500 to-blue-600 (simplified)
        backgroundColor: COLORS.primary,
        borderRadius: 28, // rounded-full
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8, // shadow-lg
    },
    // --- Modal Styles ---
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // bg-black bg-opacity-50
        justifyContent: 'flex-end', // Align modal to bottom
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 16, // rounded-t-2xl
        borderTopRightRadius: 16,
        padding: 24, // p-6
        width: '100%',
        maxHeight: '80%', // Limit height
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24, // mb-6
    },
    modalTitle: {
        fontSize: 20, // text-xl
        fontWeight: '600', // font-semibold
        color: COLORS.gray900,
    },
     sendButton: { // Simple send button for modal
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
     },
     sendButtonText: {
         color: COLORS.white,
         fontWeight: 'bold',
         fontSize: 16,
     },
     composeForm: {
        maxHeight: 400,
     },
     inputGroup: {
        marginBottom: 20,
     },
     inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.gray700,
        marginBottom: 8,
     },
     composeInput: {
        borderWidth: 1,
        borderColor: COLORS.gray300,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: COLORS.gray900,
     },
     messageInput: {
        minHeight: 150,
        paddingTop: 12,
     },
     composeActions: {
        gap: 12,
        marginTop: 16,
     },
     draftButton: {
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.primary,
     },
     draftButtonText: {
        color: COLORS.primary,
        fontWeight: '600',
        fontSize: 16,
     },
     // NEW: Quick Actions Styles
    quickActionsRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: 16,
        paddingVertical: 8,
        gap: 12,
        backgroundColor: COLORS.gray50,
    },
    quickActionBtn: {
        padding: 8,
        borderRadius: 6,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.gray200,
    },
    // NEW: Thread View Styles
    threadModalContainer: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    threadHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray200,
    },
    threadTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.gray900,
        flex: 1,
        marginLeft: 12,
    },
    threadMessages: {
        flex: 1,
        padding: 16,
    },
    threadMessage: {
        backgroundColor: COLORS.gray50,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    threadMessageMe: {
        backgroundColor: COLORS.blue100,
        alignSelf: 'flex-end',
        maxWidth: '85%',
    },
    messageHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    messageSender: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.gray900,
    },
    messageTimestamp: {
        fontSize: 12,
        color: COLORS.gray500,
    },
    messageText: {
        fontSize: 14,
        color: COLORS.gray700,
        lineHeight: 20,
    },
    threadReplyBox: {
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.gray200,
        gap: 12,
        backgroundColor: COLORS.white,
    },
    replyInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.gray300,
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        maxHeight: 100,
    },
    replyButton: {
        backgroundColor: COLORS.primary,
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    // NEW: Advanced Search Styles
    filterSection: {
        marginBottom: 24,
    },
    filterSectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.gray900,
        marginBottom: 12,
    },
    filterOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    filterOption: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.gray300,
        backgroundColor: COLORS.white,
    },
    filterOptionActive: {
        backgroundColor: COLORS.blue100,
        borderColor: COLORS.primary,
    },
    filterOptionText: {
        fontSize: 14,
        color: COLORS.gray700,
    },
    filterOptionTextActive: {
        color: COLORS.primary,
        fontWeight: '600',
    },
    filterToggle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.gray300,
        borderRadius: 8,
        marginBottom: 24,
    },
    filterToggleText: {
        fontSize: 16,
        color: COLORS.gray900,
        fontWeight: '500',
    },
    filterActions: {
        gap: 12,
    },
    applyButton: {
        backgroundColor: COLORS.primary,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    applyButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '600',
    },
    clearButton: {
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.gray300,
    },
    clearButtonText: {
        color: COLORS.gray700,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default MessagesScreen;