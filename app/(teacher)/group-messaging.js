import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const GroupMessagingScreen = () => {
    const router = useRouter();
    const { auth } = useAuth();
    const { getAllUsers, sendGroupMessage, createMessageGroup, loading } = useData();
    
    const [users, setUsers] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [groupName, setGroupName] = useState('');
    const [groupDescription, setGroupDescription] = useState('');
    const [messageSubject, setMessageSubject] = useState('');
    const [messageContent, setMessageContent] = useState('');
    const [showUserSelection, setShowUserSelection] = useState(false);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [sendingMessage, setSendingMessage] = useState(false);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        if (loading) return;
        
        setLoadingUsers(true);
        try {
            const allUsers = await getAllUsers();
            // Filter out the current user
            const otherUsers = allUsers.filter(user => user.id !== auth.userId);
            setUsers(otherUsers);
        } catch (error) {
            console.error('Error loading users:', error);
        } finally {
            setLoadingUsers(false);
        }
    };

    const toggleUserSelection = (user) => {
        if (selectedUsers.some(u => u.id === user.id)) {
            setSelectedUsers(selectedUsers.filter(u => u.id !== user.id));
        } else {
            setSelectedUsers([...selectedUsers, user]);
        }
    };

    const isSelected = (user) => {
        return selectedUsers.some(u => u.id === user.id);
    };

    const createGroup = async () => {
        if (!groupName.trim()) {
            Alert.alert('Validation Error', 'Please enter a group name');
            return;
        }
        
        if (selectedUsers.length === 0) {
            Alert.alert('Validation Error', 'Please select at least one member');
            return;
        }
        
        try {
            const groupData = {
                creatorId: auth.userId,
                memberIds: selectedUsers.map(user => user.id),
                groupName: groupName.trim(),
                groupDescription: groupDescription.trim()
            };
            
            await createMessageGroup(groupData);
            Alert.alert('Success', 'Group created successfully');
            router.back();
        } catch (error) {
            Alert.alert('Error', 'Failed to create group');
            console.error('Error creating group:', error);
        }
    };

    const sendGroupMessageHandler = async () => {
        if (selectedUsers.length === 0) {
            Alert.alert('Validation Error', 'Please select at least one recipient');
            return;
        }
        
        if (!messageSubject.trim()) {
            Alert.alert('Validation Error', 'Please enter a subject');
            return;
        }
        
        if (!messageContent.trim()) {
            Alert.alert('Validation Error', 'Please enter a message');
            return;
        }
        
        setSendingMessage(true);
        try {
            const messageData = {
                senderId: auth.userId,
                receiverIds: selectedUsers.map(user => user.id),
                subject: messageSubject.trim(),
                message: messageContent.trim(),
                groupName: groupName || 'Group Message'
            };
            
            await sendGroupMessage(messageData);
            Alert.alert('Success', 'Message sent successfully');
            
            // Reset form
            setMessageSubject('');
            setMessageContent('');
            setSelectedUsers([]);
        } catch (error) {
            Alert.alert('Error', 'Failed to send message');
            console.error('Error sending group message:', error);
        } finally {
            setSendingMessage(false);
        }
    };

    const renderUserItem = ({ item }) => (
        <TouchableOpacity 
            style={[styles.userItem, isSelected(item) && styles.selectedUserItem]}
            onPress={() => toggleUserSelection(item)}
        >
            <View style={styles.userItemLeft}>
                <Image 
                    source={{ uri: item.photo }} 
                    style={styles.userPhoto}
                />
                <View>
                    <Text style={styles.userName}>{item.name}</Text>
                    <Text style={styles.userRole}>{item.role}</Text>
                </View>
            </View>
            {isSelected(item) && (
                <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
            )}
        </TouchableOpacity>
    );

    if (loadingUsers) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#374151" />
                    <Text style={styles.loadingText}>Loading users...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => router.back()} 
                    style={styles.backButton}
                >
                    <Ionicons name="arrow-back" size={24} color="#374151" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Group Messaging</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Group Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Group Information</Text>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Group Name *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter group name"
                            value={groupName}
                            onChangeText={setGroupName}
                        />
                    </View>
                    
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Enter group description"
                            value={groupDescription}
                            onChangeText={setGroupDescription}
                            multiline
                            numberOfLines={3}
                        />
                    </View>
                </View>

                {/* Recipients */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recipients *</Text>
                        <TouchableOpacity 
                            style={styles.addButton}
                            onPress={() => setShowUserSelection(true)}
                        >
                            <Ionicons name="add" size={20} color="#3B82F6" />
                            <Text style={styles.addButtonText}>Add</Text>
                        </TouchableOpacity>
                    </View>
                    
                    {selectedUsers.length > 0 ? (
                        <View style={styles.selectedUsersContainer}>
                            {selectedUsers.map((user, index) => (
                                <View key={user.id} style={styles.selectedUserTag}>
                                    <Text style={styles.selectedUserTagText} numberOfLines={1}>
                                        {user.name}
                                    </Text>
                                    <TouchableOpacity 
                                        onPress={() => toggleUserSelection(user)}
                                        style={styles.removeUserButton}
                                    >
                                        <Ionicons name="close" size={16} color="#9CA3AF" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.noRecipientsText}>No recipients selected</Text>
                    )}
                </View>

                {/* Message */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Message</Text>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Subject *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter message subject"
                            value={messageSubject}
                            onChangeText={setMessageSubject}
                        />
                    </View>
                    
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Message *</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Enter your message"
                            value={messageContent}
                            onChangeText={setMessageContent}
                            multiline
                            numberOfLines={5}
                        />
                    </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity 
                        style={[styles.button, styles.createButton]}
                        onPress={createGroup}
                        disabled={sendingMessage}
                    >
                        <Text style={styles.buttonText}>Create Group</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={[styles.button, styles.sendButton]}
                        onPress={sendGroupMessageHandler}
                        disabled={sendingMessage}
                    >
                        {sendingMessage ? (
                            <ActivityIndicator color="#FFFFFF" size="small" />
                        ) : (
                            <Text style={styles.buttonText}>Send Message</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* User Selection Modal */}
            <Modal
                visible={showUserSelection}
                animationType="slide"
                transparent={false}
            >
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity 
                            onPress={() => setShowUserSelection(false)}
                            style={styles.modalBackButton}
                        >
                            <Ionicons name="arrow-back" size={24} color="#374151" />
                        </TouchableOpacity>
                        <Text style={styles.modalTitle}>Select Recipients</Text>
                        <TouchableOpacity 
                            onPress={() => setShowUserSelection(false)}
                            style={styles.doneButton}
                        >
                            <Text style={styles.doneButtonText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                    
                    <View style={styles.searchContainer}>
                        <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search users..."
                            // Add search functionality here if needed
                        />
                    </View>
                    
                    <FlatList
                        data={users}
                        renderItem={renderUserItem}
                        keyExtractor={(item) => item.id}
                        style={styles.userList}
                        showsVerticalScrollIndicator={false}
                    />
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#6B7280',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    section: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#1F2937',
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    addButtonText: {
        color: '#3B82F6',
        fontWeight: '500',
        marginLeft: 4,
    },
    selectedUsersContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    selectedUserTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    selectedUserTagText: {
        color: '#3B82F6',
        fontWeight: '500',
        maxWidth: 120,
    },
    removeUserButton: {
        marginLeft: 6,
        padding: 2,
    },
    noRecipientsText: {
        color: '#9CA3AF',
        fontStyle: 'italic',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    button: {
        flex: 1,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginHorizontal: 8,
    },
    createButton: {
        backgroundColor: '#F3F4F6',
    },
    sendButton: {
        backgroundColor: '#374151',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    modalBackButton: {
        padding: 4,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
    },
    doneButton: {
        padding: 4,
    },
    doneButtonText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#374151',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        margin: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        paddingHorizontal: 12,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 16,
        color: '#1F2937',
    },
    userList: {
        flex: 1,
        paddingHorizontal: 16,
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    selectedUserItem: {
        backgroundColor: '#EFF6FF',
    },
    userItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userPhoto: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    userName: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1F2937',
    },
    userRole: {
        fontSize: 14,
        color: '#6B7280',
    },
});

export default GroupMessagingScreen;