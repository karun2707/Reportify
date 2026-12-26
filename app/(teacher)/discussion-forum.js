import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import COLORS from '../../constants/Colors';

const DiscussionForum = () => {
  const [threads, setThreads] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showThreadModal, setShowThreadModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showModerateModal, setShowModerateModal] = useState(false);
  const [currentThread, setCurrentThread] = useState(null);
  const [moderatePost, setModeratePost] = useState(null);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    categoryId: '',
    author: 'Teacher User',
    authorId: 't001'
  });
  const [activeTab, setActiveTab] = useState('all');
  const [filter, setFilter] = useState('all');

  // Mock data for discussion threads and categories
  useEffect(() => {
    const mockCategories = [
      { id: 'announcements', name: 'Announcements', count: 12, color: COLORS.red600 },
      { id: 'math', name: 'Mathematics', count: 23, color: COLORS.green600 },
      { id: 'science', name: 'Science', count: 31, color: COLORS.orange600 },
      { id: 'english', name: 'English', count: 18, color: COLORS.purple600 },
      { id: 'history', name: 'History', count: 12, color: COLORS.blue600 },
      { id: 'pedagogy', name: 'Pedagogy', count: 8, color: COLORS.teal600 },
      { id: 'resources', name: 'Resources', count: 15, color: COLORS.indigo600 }
    ];

    const mockThreads = [
      {
        id: '1',
        title: 'Homework Help - Quadratic Equations',
        content: 'Can someone explain how to solve quadratic equations using the quadratic formula?',
        author: 'Emma Johnson',
        authorId: 's001',
        category: 'math',
        replies: 12,
        views: 45,
        createdAt: new Date(Date.now() - 3600000),
        lastActivity: new Date(Date.now() - 1800000),
        isPinned: true,
        isClosed: false,
        tags: ['homework', 'math', 'quadratic'],
        upvotes: 8,
        downvotes: 1,
        posts: [
          {
            id: 'p1',
            content: 'The quadratic formula is x = [-b ± √(b²-4ac)] / 2a',
            author: 'John Smith',
            authorId: 't001',
            createdAt: new Date(Date.now() - 3600000),
            upvotes: 5,
            downvotes: 0
          },
          {
            id: 'p2',
            content: 'Thanks for the explanation! Could you show an example?',
            author: 'Emma Johnson',
            authorId: 's001',
            createdAt: new Date(Date.now() - 1800000),
            upvotes: 3,
            downvotes: 0
          }
        ]
      },
      {
        id: '2',
        title: 'Study Group for Biology Test',
        content: 'Looking for people to form a study group for the upcoming biology test on cellular respiration.',
        author: 'Michael Chen',
        authorId: 's002',
        category: 'science',
        replies: 8,
        views: 23,
        createdAt: new Date(Date.now() - 7200000),
        lastActivity: new Date(Date.now() - 3600000),
        isPinned: false,
        isClosed: false,
        tags: ['study-group', 'biology', 'test'],
        upvotes: 5,
        downvotes: 0,
        posts: [
          {
            id: 'p3',
            content: 'I\'m interested! Count me in.',
            author: 'Sophia Rodriguez',
            authorId: 's003',
            createdAt: new Date(Date.now() - 7200000),
            upvotes: 2,
            downvotes: 0
          }
        ]
      },
      {
        id: '3',
        title: 'New Teaching Resource: Interactive Periodic Table',
        content: 'Just discovered an amazing interactive periodic table that my students love. Thought I\'d share!',
        author: 'Sarah Johnson',
        authorId: 't002',
        category: 'resources',
        replies: 15,
        views: 67,
        createdAt: new Date(Date.now() - 86400000),
        lastActivity: new Date(Date.now() - 43200000),
        isPinned: false,
        isClosed: false,
        tags: ['resources', 'chemistry', 'tools'],
        upvotes: 12,
        downvotes: 0,
        posts: []
      },
      {
        id: '4',
        title: 'Important: School Assembly Tomorrow',
        content: 'Don\'t forget about the school assembly tomorrow at 9 AM in the auditorium.',
        author: 'Admin User',
        authorId: 'a001',
        category: 'announcements',
        replies: 3,
        views: 156,
        createdAt: new Date(Date.now() - 172800000),
        lastActivity: new Date(Date.now() - 86400000),
        isPinned: true,
        isClosed: false,
        tags: ['announcement', 'assembly'],
        upvotes: 2,
        downvotes: 0,
        posts: []
      },
      {
        id: '5',
        title: 'Best Practices for Online Learning',
        content: 'What strategies have worked well for engaging students in online learning?',
        author: 'Mark Wilson',
        authorId: 't003',
        category: 'pedagogy',
        replies: 22,
        views: 89,
        createdAt: new Date(Date.now() - 259200000),
        lastActivity: new Date(Date.now() - 172800000),
        isPinned: false,
        isClosed: false,
        tags: ['online-learning', 'engagement', 'strategies'],
        upvotes: 18,
        downvotes: 0,
        posts: []
      }
    ];

    setCategories(mockCategories);
    setThreads(mockThreads);
    setLoading(false);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const filteredThreads = threads.filter(thread => {
    const matchesCategory = filter === 'all' || thread.category === filter;
    const matchesStatus = activeTab === 'all' || 
                         (activeTab === 'pinned' && thread.isPinned) ||
                         (activeTab === 'open' && !thread.isClosed) ||
                         (activeTab === 'closed' && thread.isClosed);
    return matchesCategory && matchesStatus;
  });

  const createThread = () => {
    if (!newPost.title || !newPost.content || !newPost.categoryId) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const thread = {
      id: Date.now().toString(),
      title: newPost.title,
      content: newPost.content,
      author: newPost.author,
      authorId: newPost.authorId,
      category: newPost.categoryId,
      replies: 0,
      views: 0,
      createdAt: new Date(),
      lastActivity: new Date(),
      isPinned: false,
      isClosed: false,
      tags: [],
      upvotes: 0,
      downvotes: 0,
      posts: []
    };

    setThreads(prev => [thread, ...prev]);
    setShowCreateModal(false);
    setNewPost({
      title: '',
      content: '',
      categoryId: '',
      author: 'Teacher User',
      authorId: 't001'
    });
  };

  const pinThread = (threadId) => {
    setThreads(prev => prev.map(thread => 
      thread.id === threadId ? { ...thread, isPinned: !thread.isPinned } : thread
    ));
  };

  const closeThread = (threadId) => {
    setThreads(prev => prev.map(thread => 
      thread.id === threadId ? { ...thread, isClosed: !thread.isClosed } : thread
    ));
  };

  const deleteThread = (threadId) => {
    Alert.alert(
      'Delete Thread',
      'Are you sure you want to delete this thread? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setThreads(prev => prev.filter(thread => thread.id !== threadId));
          }
        }
      ]
    );
  };

  const handleModeratePost = (postId, action) => {
    if (action === 'delete') {
      setThreads(prev => prev.map(thread => ({
        ...thread,
        posts: thread.posts.filter(post => post.id !== postId)
      })));
    }
    setShowModerateModal(false);
    setModeratePost(null);
  };

  const replyToThread = (threadId, content) => {
    if (!content.trim()) return;

    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        const newPost = {
          id: Date.now().toString(),
          content: content,
          author: 'Teacher User',
          authorId: 't001',
          createdAt: new Date(),
          upvotes: 0,
          downvotes: 0
        };
        return {
          ...thread,
          posts: [...thread.posts, newPost],
          replies: thread.replies + 1,
          lastActivity: new Date()
        };
      }
      return thread;
    }));

    Alert.alert('Success', 'Reply posted successfully!');
  };

  const ThreadItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.threadItem}
      onPress={() => {
        setCurrentThread(item);
        setShowThreadModal(true);
      }}
    >
      <View style={styles.threadHeader}>
        <Text style={styles.threadTitle}>{item.title}</Text>
        {item.isPinned && (
          <Ionicons name="pin-outline" size={16} color={COLORS.orange600} />
        )}
      </View>
      
      <Text style={styles.threadAuthor}>by {item.author}</Text>
      <Text style={styles.threadContent} numberOfLines={2}>{item.content}</Text>
      
      <View style={styles.threadMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="chatbox-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.replies} replies</Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="eye-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.views} views</Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="thumbs-up-outline" size={14} color={COLORS.gray600} />
          <Text style={styles.metaText}>{item.upvotes} upvotes</Text>
        </View>
        
        <Text style={styles.timeAgo}>
          {Math.floor((Date.now() - item.createdAt.getTime()) / 60000)}m ago
        </Text>
      </View>
      
      <View style={styles.tagsContainer}>
        {item.tags && Array.isArray(item.tags) ? 
          item.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))
        : null}
      </View>
      
      <View style={styles.threadActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => pinThread(item.id)}
        >
          <Ionicons 
            name={item.isPinned ? "pin" : "pin-outline"} 
            size={16} 
            color={item.isPinned ? COLORS.orange600 : COLORS.gray600} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => closeThread(item.id)}
        >
          <Ionicons 
            name={item.isClosed ? "lock-open-outline" : "lock-closed-outline"} 
            size={16} 
            color={item.isClosed ? COLORS.red600 : COLORS.gray600} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => deleteThread(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.red600} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const PostItem = ({ post, threadId }) => (
    <View style={styles.postItem}>
      <View style={styles.postHeader}>
        <Text style={styles.postAuthor}>{post.author}</Text>
        <Text style={styles.postTime}>
          {Math.floor((Date.now() - post.createdAt.getTime()) / 60000)}m ago
        </Text>
      </View>
      
      <Text style={styles.postContent}>{post.content}</Text>
      
      <View style={styles.postActions}>
        <TouchableOpacity
          style={styles.voteButton}
          onPress={() => Alert.alert('Upvote', 'Upvoting post...')}
        >
          <Ionicons name="thumbs-up-outline" size={16} color={COLORS.gray600} />
          <Text style={styles.voteCount}>{post.upvotes}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.voteButton}
          onPress={() => Alert.alert('Downvote', 'Downvoting post...')}
        >
          <Ionicons name="thumbs-down-outline" size={16} color={COLORS.gray600} />
          <Text style={styles.voteCount}>{post.downvotes}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.moderateButton}
          onPress={() => {
            setModeratePost({ ...post, threadId });
            setShowModerateModal(true);
          }}
        >
          <Ionicons name="ellipsis-horizontal" size={16} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Discussion Forum</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.createButtonText}>New Post</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'all' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'all' && styles.activeTabText
          ]}>
            All
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'pinned' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('pinned')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'pinned' && styles.activeTabText
          ]}>
            Pinned
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'open' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('open')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'open' && styles.activeTabText
          ]}>
            Open
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'closed' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('closed')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'closed' && styles.activeTabText
          ]}>
            Closed
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', ...categories.map(cat => cat.id)].map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.filterButton,
                filter === cat && styles.activeFilterButton
              ]}
              onPress={() => setFilter(cat)}
            >
              <Text style={[
                styles.filterText,
                filter === cat && styles.activeFilterText
              ]}>
                {cat === 'all' ? 'All Categories' : categories.find(c => c.id === cat)?.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredThreads}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ThreadItem item={item} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Thread Details Modal */}
      <Modal
        visible={showThreadModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowThreadModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentThread?.title}</Text>
              <TouchableOpacity onPress={() => setShowThreadModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.threadDetails}>
                <View style={styles.threadMeta}>
                  <Text style={styles.threadAuthor}>by {currentThread?.author}</Text>
                  <Text style={styles.threadTime}>
                    {(currentThread?.createdAt && typeof currentThread.createdAt.toLocaleString === 'function') ? currentThread.createdAt.toLocaleString() : 'N/A'}
                  </Text>
                </View>
                
                <Text style={styles.threadContent}>{currentThread?.content}</Text>
                
                <View style={styles.threadStats}>
                  <View style={styles.statItem}>
                    <Ionicons name="chatbox-outline" size={16} color={COLORS.gray600} />
                    <Text style={styles.statText}>{currentThread?.replies} replies</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Ionicons name="eye-outline" size={16} color={COLORS.gray600} />
                    <Text style={styles.statText}>{currentThread?.views} views</Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Ionicons name="thumbs-up-outline" size={16} color={COLORS.gray600} />
                    <Text style={styles.statText}>{currentThread?.upvotes} upvotes</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Replies ({currentThread?.posts ? currentThread.posts.length : 0})</Text>
                {currentThread?.posts && Array.isArray(currentThread.posts) ? 
                  currentThread.posts.map((post) => (
                    <PostItem key={post.id} post={post} threadId={currentThread.id} />
                  ))
                : null}
              </View>
              
              <View style={styles.replySection}>
                <TextInput
                  style={styles.replyInput}
                  placeholder="Write a reply..."
                  multiline
                  numberOfLines={3}
                  onChangeText={(text) => {
                    // Handle reply text change if needed
                  }}
                />
                
                <TouchableOpacity
                  style={styles.replyButton}
                  onPress={() => {
                    // This would be handled by a function that captures the input
                    Alert.alert('Reply Posted', 'Your reply has been posted.');
                  }}
                >
                  <Text style={styles.replyButtonText}>Post Reply</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Create Thread Modal */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Thread</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.input}
                placeholder="Thread Title"
                value={newPost.title}
                onChangeText={(text) => setNewPost({...newPost, title: text})}
              />
              
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Thread Content"
                value={newPost.content}
                onChangeText={(text) => setNewPost({...newPost, content: text})}
                multiline
                numberOfLines={4}
              />
              
              <Text style={styles.label}>Category</Text>
              <View style={styles.categorySelector}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryOption,
                      newPost.categoryId === category.id && styles.selectedCategoryOption
                    ]}
                    onPress={() => setNewPost({...newPost, categoryId: category.id})}
                  >
                    <Text style={[
                      styles.categoryText,
                      newPost.categoryId === category.id && styles.selectedCategoryText
                    ]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowCreateModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.createButton}
                  onPress={createThread}
                >
                  <Text style={styles.createButtonText}>Create Thread</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Moderate Post Modal */}
      <Modal
        visible={showModerateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowModerateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Moderate Post</Text>
              <TouchableOpacity onPress={() => setShowModerateModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.moderateOptions}>
              <TouchableOpacity
                style={styles.moderateOption}
                onPress={() => handleModeratePost(moderatePost?.id, 'report')}
              >
                <Ionicons name="flag-outline" size={20} color={COLORS.orange600} />
                <Text style={styles.moderateText}>Report Post</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.moderateOption}
                onPress={() => handleModeratePost(moderatePost?.id, 'delete')}
              >
                <Ionicons name="trash-outline" size={20} color={COLORS.red600} />
                <Text style={styles.moderateText}>Delete Post</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.moderateOption}
                onPress={() => {
                  setShowModerateModal(false);
                  setModeratePost(null);
                }}
              >
                <Ionicons name="close-outline" size={20} color={COLORS.gray600} />
                <Text style={styles.moderateText}>Cancel</Text>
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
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
  threadItem: {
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
  threadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  threadTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    flex: 1,
  },
  threadAuthor: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  threadContent: {
    fontSize: 14,
    color: COLORS.gray700,
    marginBottom: 8,
    lineHeight: 20,
  },
  threadMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  timeAgo: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: COLORS.blue100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    color: COLORS.blue600,
    fontWeight: '500',
  },
  threadActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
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
    maxHeight: '50%',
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
  threadDetails: {
    padding: 16,
  },
  threadStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  statItem: {
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 4,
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
  postItem: {
    backgroundColor: COLORS.gray50,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  postAuthor: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.black,
  },
  postTime: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  postContent: {
    fontSize: 14,
    color: COLORS.black,
    lineHeight: 20,
    marginBottom: 8,
  },
  postActions: {
    flexDirection: 'row',
  },
  voteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  voteCount: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
  },
  moderateButton: {
    marginLeft: 'auto',
    padding: 4,
  },
  replySection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  replyInput: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    height: 80,
    textAlignVertical: 'top',
  },
  replyButton: {
    backgroundColor: COLORS.blue600,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  replyButtonText: {
    color: COLORS.white,
    fontWeight: '500',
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
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.black,
    marginBottom: 8,
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  categoryOption: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedCategoryOption: {
    backgroundColor: COLORS.blue600,
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.gray700,
  },
  selectedCategoryText: {
    color: COLORS.white,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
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
  createButton: {
    flex: 1,
    padding: 12,
    backgroundColor: COLORS.blue600,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  createButtonText: {
    color: COLORS.white,
    fontWeight: '500',
  },
  moderateOptions: {
    padding: 16,
  },
  moderateOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  moderateText: {
    fontSize: 16,
    color: COLORS.black,
    marginLeft: 12,
  },
});

export default DiscussionForum;