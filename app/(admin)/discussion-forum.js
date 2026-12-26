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
  const [showModerationModal, setShowModerationModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [currentThread, setCurrentThread] = useState(null);
  const [moderationAction, setModerationAction] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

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
        reported: 0,
        flagged: false,
        posts: [
          {
            id: 'p1',
            content: 'The quadratic formula is x = [-b ± √(b²-4ac)] / 2a',
            author: 'John Smith',
            authorId: 't001',
            createdAt: new Date(Date.now() - 3600000),
            upvotes: 5,
            downvotes: 0,
            reported: 0,
            flagged: false
          },
          {
            id: 'p2',
            content: 'Thanks for the explanation! Could you show an example?',
            author: 'Emma Johnson',
            authorId: 's001',
            createdAt: new Date(Date.now() - 1800000),
            upvotes: 3,
            downvotes: 0,
            reported: 0,
            flagged: false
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
        reported: 2,
        flagged: true,
        posts: [
          {
            id: 'p3',
            content: 'I\'m interested! Count me in.',
            author: 'Sophia Rodriguez',
            authorId: 's003',
            createdAt: new Date(Date.now() - 7200000),
            upvotes: 2,
            downvotes: 0,
            reported: 1,
            flagged: false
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
        reported: 0,
        flagged: false,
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
        reported: 0,
        flagged: false,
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
        reported: 1,
        flagged: false,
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
                         (activeTab === 'closed' && thread.isClosed) ||
                         (activeTab === 'flagged' && thread.flagged) ||
                         (activeTab === 'reported' && thread.reported > 0);
    const matchesSearch = thread.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         thread.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         thread.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesStatus && matchesSearch;
  });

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

  const resolveFlag = (threadId) => {
    setThreads(prev => prev.map(thread => 
      thread.id === threadId ? { ...thread, flagged: false, reported: 0 } : thread
    ));
  };

  const moderatePost = (postId, threadId, action) => {
    if (action === 'delete') {
      setThreads(prev => prev.map(thread => {
        if (thread.id === threadId) {
          return {
            ...thread,
            posts: thread.posts.filter(post => post.id !== postId),
            replies: thread.replies - 1
          };
        }
        return thread;
      }));
    } else if (action === 'resolve') {
      setThreads(prev => prev.map(thread => {
        if (thread.id === threadId) {
          return {
            ...thread,
            posts: thread.posts.map(post => 
              post.id === postId ? { ...post, flagged: false, reported: 0 } : post
            )
          };
        }
        return thread;
      }));
    }
    setShowModerationModal(false);
    setModerationAction(null);
  };

  const getAnalytics = () => {
    const totalThreads = threads.length;
    const totalPosts = threads.reduce((sum, thread) => sum + thread.posts.length, 0);
    const flaggedThreads = threads.filter(t => t.flagged).length;
    const reportedThreads = threads.filter(t => t.reported > 0).length;
    const activeCategories = [...new Set(threads.map(t => t.category))].length;
    
    return {
      totalThreads,
      totalPosts,
      flaggedThreads,
      reportedThreads,
      activeCategories
    };
  };

  const ThreadItem = ({ item }) => (
    <View style={styles.threadItem}>
      <TouchableOpacity 
        style={styles.threadContentWrapper}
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
          {item.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>
      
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
        
        {item.flagged && (
          <TouchableOpacity
            style={styles.resolveButton}
            onPress={() => resolveFlag(item.id)}
          >
            <Ionicons name="checkmark-outline" size={16} color={COLORS.white} />
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => deleteThread(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.red600} />
        </TouchableOpacity>
      </View>
      
      {(item.flagged || item.reported > 0) && (
        <View style={styles.warningBadge}>
          <Ionicons name="warning-outline" size={14} color={COLORS.orange600} />
          <Text style={styles.warningText}>
            {item.flagged ? 'FLAGGED' : `${item.reported} REPORTS`}
          </Text>
        </View>
      )}
    </View>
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
            setModerationAction({ ...post, threadId });
            setShowModerationModal(true);
          }}
        >
          <Ionicons name="ellipsis-horizontal" size={16} color={COLORS.gray600} />
        </TouchableOpacity>
      </View>
      
      {(post.flagged || post.reported > 0) && (
        <View style={styles.postWarning}>
          <Ionicons name="warning-outline" size={12} color={COLORS.orange600} />
          <Text style={styles.postWarningText}>
            {post.flagged ? 'FLAGGED' : `${post.reported} REPORTS`}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Discussion Forum Admin</Text>
        <TouchableOpacity 
          style={styles.analyticsButton}
          onPress={() => setShowAnalyticsModal(true)}
        >
          <Ionicons name="analytics-outline" size={20} color={COLORS.white} />
          <Text style={styles.analyticsButtonText}>Analytics</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={COLORS.gray500} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search threads..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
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
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{threads.length}</Text>
          </View>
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
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{threads.filter(t => t.isPinned).length}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'flagged' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('flagged')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'flagged' && styles.activeTabText
          ]}>
            Flagged
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{threads.filter(t => t.flagged).length}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'reported' && styles.activeTabButton
          ]}
          onPress={() => setActiveTab('reported')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'reported' && styles.activeTabText
          ]}>
            Reported
          </Text>
          <View style={styles.tabCount}>
            <Text style={styles.tabCountText}>{threads.filter(t => t.reported > 0).length}</Text>
          </View>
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
                    {currentThread?.createdAt.toLocaleString()}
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
                  
                  <View style={styles.statItem}>
                    <Ionicons name="flag-outline" size={16} color={COLORS.orange600} />
                    <Text style={styles.statText}>{currentThread?.reported} reports</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Replies ({currentThread?.posts.length})</Text>
                {currentThread?.posts.map((post) => (
                  <PostItem key={post.id} post={post} threadId={currentThread.id} />
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Moderation Action Modal */}
      <Modal
        visible={showModerationModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowModerationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Moderate Post</Text>
              <TouchableOpacity onPress={() => setShowModerationModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.moderateOptions}>
              <TouchableOpacity
                style={styles.moderateOption}
                onPress={() => {
                  moderatePost(moderationAction?.id, moderationAction?.threadId, 'delete');
                  Alert.alert('Deleted', 'Post has been deleted.');
                }}
              >
                <Ionicons name="trash-outline" size={20} color={COLORS.red600} />
                <Text style={styles.moderateText}>Delete Post</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.moderateOption}
                onPress={() => {
                  moderatePost(moderationAction?.id, moderationAction?.threadId, 'resolve');
                  Alert.alert('Resolved', 'Report has been resolved.');
                }}
              >
                <Ionicons name="checkmark-done-outline" size={20} color={COLORS.green600} />
                <Text style={styles.moderateText}>Resolve Report</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.moderateOption}
                onPress={() => {
                  setShowModerationModal(false);
                  setModerationAction(null);
                }}
              >
                <Ionicons name="close-outline" size={20} color={COLORS.gray600} />
                <Text style={styles.moderateText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Analytics Modal */}
      <Modal
        visible={showAnalyticsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAnalyticsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Forum Analytics</Text>
              <TouchableOpacity onPress={() => setShowAnalyticsModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.analyticsSection}>
                <View style={styles.analyticsCard}>
                  <View style={styles.analyticsItem}>
                    <Ionicons name="chatbox-ellipses-outline" size={24} color={COLORS.blue600} />
                    <Text style={styles.analyticsValue}>{getAnalytics().totalThreads}</Text>
                    <Text style={styles.analyticsLabel}>Total Threads</Text>
                  </View>
                  
                  <View style={styles.analyticsItem}>
                    <Ionicons name="chatbubble-ellipses-outline" size={24} color={COLORS.green600} />
                    <Text style={styles.analyticsValue}>{getAnalytics().totalPosts}</Text>
                    <Text style={styles.analyticsLabel}>Total Posts</Text>
                  </View>
                  
                  <View style={styles.analyticsItem}>
                    <Ionicons name="albums-outline" size={24} color={COLORS.orange600} />
                    <Text style={styles.analyticsValue}>{getAnalytics().activeCategories}</Text>
                    <Text style={styles.analyticsLabel}>Active Categories</Text>
                  </View>
                </View>
                
                <View style={styles.analyticsCard}>
                  <View style={styles.analyticsItem}>
                    <Ionicons name="flag-outline" size={24} color={COLORS.red600} />
                    <Text style={styles.analyticsValue}>{getAnalytics().flaggedThreads}</Text>
                    <Text style={styles.analyticsLabel}>Flagged Threads</Text>
                  </View>
                  
                  <View style={styles.analyticsItem}>
                    <Ionicons name="alert-circle-outline" size={24} color={COLORS.orange600} />
                    <Text style={styles.analyticsValue}>{getAnalytics().reportedThreads}</Text>
                    <Text style={styles.analyticsLabel}>Reported Threads</Text>
                  </View>
                  
                  <View style={styles.analyticsItem}>
                    <Ionicons name="pie-chart-outline" size={24} color={COLORS.purple600} />
                    <Text style={styles.analyticsValue}>
                      {getAnalytics().totalPosts > 0 ? 
                        Math.round((getAnalytics().flaggedThreads + getAnalytics().reportedThreads) / getAnalytics().totalPosts * 100) 
                        : 0}%
                    </Text>
                    <Text style={styles.analyticsLabel}>Moderation Rate</Text>
                  </View>
                </View>
                
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Top Categories</Text>
                  {categories.slice(0, 5).map((category, index) => (
                    <View key={index} style={styles.categoryStat}>
                      <Text style={styles.categoryName}>{category.name}</Text>
                      <View style={styles.categoryBar}>
                        <View 
                          style={[styles.categoryFill, { 
                            width: `${(category.count / Math.max(...categories.map(c => c.count))) * 100}%`,
                            backgroundColor: category.color 
                          }]} 
                        />
                      </View>
                      <Text style={styles.categoryCount}>{category.count}</Text>
                    </View>
                  ))}
                </View>
                
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Moderation Activity</Text>
                  <View style={styles.moderationChart}>
                    {[
                      { day: 'Mon', moderated: 5 },
                      { day: 'Tue', moderated: 8 },
                      { day: 'Wed', moderated: 3 },
                      { day: 'Thu', moderated: 12 },
                      { day: 'Fri', moderated: 7 },
                      { day: 'Sat', moderated: 2 },
                      { day: 'Sun', moderated: 4 }
                    ].map((item, index) => (
                      <View key={index} style={styles.dayStat}>
                        <Text style={styles.dayLabel}>{item.day}</Text>
                        <View style={styles.dayBar}>
                          <View 
                            style={[styles.dayFill, { height: `${(item.moderated / 12) * 100}%` }]} 
                          />
                        </View>
                        <Text style={styles.dayValue}>{item.moderated}</Text>
                      </View>
                    ))}
                  </View>
                </View>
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
  analyticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blue600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  analyticsButtonText: {
    color: COLORS.white,
    marginLeft: 6,
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  searchIcon: {
    marginLeft: 12,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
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
  threadContentWrapper: {
    flex: 1,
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
  resolveButton: {
    backgroundColor: COLORS.green600,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  warningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orange100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  warningText: {
    fontSize: 12,
    color: COLORS.orange600,
    marginLeft: 4,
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
  postWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orange100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  postWarningText: {
    fontSize: 12,
    color: COLORS.orange600,
    marginLeft: 4,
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
  analyticsSection: {
    padding: 16,
  },
  analyticsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  analyticsItem: {
    alignItems: 'center',
    flex: 1,
  },
  analyticsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: 4,
  },
  analyticsLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 2,
  },
  categoryStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    width: 100,
    fontSize: 14,
    color: COLORS.black,
  },
  categoryBar: {
    flex: 1,
    height: 20,
    backgroundColor: COLORS.gray200,
    borderRadius: 10,
    overflow: 'hidden',
    marginRight: 8,
  },
  categoryFill: {
    height: '100%',
    borderRadius: 10,
  },
  categoryCount: {
    width: 30,
    fontSize: 14,
    color: COLORS.black,
    fontWeight: 'bold',
  },
  moderationChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    marginTop: 16,
  },
  dayStat: {
    alignItems: 'center',
    flex: 1,
  },
  dayLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  dayBar: {
    width: '60%',
    height: 60,
    backgroundColor: COLORS.gray200,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  dayFill: {
    width: '100%',
    backgroundColor: COLORS.blue600,
    position: 'absolute',
    bottom: 0,
    borderRadius: 4,
  },
  dayValue: {
    fontSize: 12,
    color: COLORS.black,
    fontWeight: 'bold',
  },
});

export default DiscussionForum;