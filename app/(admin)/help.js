import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { helpService } from '../services/helpService';

const AdminHelpScreen = () => {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTopic, setSelectedTopic] = useState(null);
    const [searchResults, setSearchResults] = useState([]);

    const handleSearch = (query) => {
        setSearchQuery(query);
        if (query.trim().length > 0) {
            const results = helpService.searchTopics(query);
            setSearchResults(results);
        } else {
            setSearchResults([]);
        }
    };

    const handleTopicSelect = (topicId) => {
        const topic = helpService.getTopic(topicId);
        if (topic) {
            setSelectedTopic({
                id: topicId,
                ...topic
            });
            setSearchResults([]);
            setSearchQuery('');
        }
    };

    const handleBackToTopics = () => {
        setSelectedTopic(null);
    };

    const renderTopicItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.topicItem}
            onPress={() => handleTopicSelect(item.id)}
        >
            <View style={styles.topicIcon}>
                <Ionicons name="document-text-outline" size={20} color="#374151" />
            </View>
            <View style={styles.topicContent}>
                <Text style={styles.topicTitle}>{item.title}</Text>
                {item.excerpt && (
                    <Text style={styles.topicExcerpt} numberOfLines={2}>
                        {item.excerpt}
                    </Text>
                )}
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </TouchableOpacity>
    );

    const renderPopularTopics = () => {
        const popularTopics = helpService.getPopularTopics();
        return (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Popular Topics</Text>
                {popularTopics.map((topic) => (
                    <TouchableOpacity 
                        key={topic.id}
                        style={styles.popularTopicItem}
                        onPress={() => handleTopicSelect(topic.id)}
                    >
                        <Text style={styles.popularTopicText}>{topic.title}</Text>
                        <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    const renderAllTopics = () => {
        const allTopics = helpService.getAllTopics();
        return (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>All Topics</Text>
                {allTopics.map((topic) => (
                    <TouchableOpacity 
                        key={topic.id}
                        style={styles.allTopicItem}
                        onPress={() => handleTopicSelect(topic.id)}
                    >
                        <Text style={styles.allTopicText}>{topic.title}</Text>
                        <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    if (selectedTopic) {
        return (
            <SafeAreaView style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        onPress={handleBackToTopics}
                        style={styles.backButton}
                    >
                        <Ionicons name="arrow-back" size={24} color="#374151" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {selectedTopic.title}
                    </Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Content */}
                <ScrollView 
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    <Text style={styles.topicTitleLarge}>{selectedTopic.title}</Text>
                    <Text style={styles.topicContentText}>
                        {selectedTopic.content}
                    </Text>

                    {/* Related Topics */}
                    <View style={styles.relatedSection}>
                        <Text style={styles.sectionTitle}>Related Topics</Text>
                        {helpService.getRelatedTopics(selectedTopic.id).slice(0, 3).map((related) => (
                            <TouchableOpacity 
                                key={related.id}
                                style={styles.relatedTopicItem}
                                onPress={() => handleTopicSelect(related.id)}
                            >
                                <Text style={styles.relatedTopicText}>{related.title}</Text>
                                <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>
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
                <Text style={styles.headerTitle}>Admin Help Center</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search help topics..."
                    value={searchQuery}
                    onChangeText={handleSearch}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity 
                        onPress={() => handleSearch('')}
                        style={styles.clearButton}
                    >
                        <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                )}
            </View>

            <ScrollView 
                style={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Search Results */}
                {searchResults.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Search Results</Text>
                        <FlatList
                            data={searchResults}
                            renderItem={renderTopicItem}
                            keyExtractor={(item) => item.id}
                            scrollEnabled={false}
                        />
                    </View>
                )}

                {/* Popular Topics */}
                {searchResults.length === 0 && renderPopularTopics()}

                {/* All Topics */}
                {searchResults.length === 0 && renderAllTopics()}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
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
        flex: 1,
        textAlign: 'center',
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
    clearButton: {
        padding: 4,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    section: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        padding: 16,
        paddingBottom: 8,
    },
    topicItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    topicIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    topicContent: {
        flex: 1,
        marginRight: 12,
    },
    topicTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1F2937',
        marginBottom: 4,
    },
    topicExcerpt: {
        fontSize: 14,
        color: '#6B7280',
    },
    popularTopicItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    popularTopicText: {
        fontSize: 16,
        color: '#1F2937',
    },
    allTopicItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    allTopicText: {
        fontSize: 16,
        color: '#1F2937',
    },
    topicTitleLarge: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 16,
    },
    topicContentText: {
        fontSize: 16,
        color: '#374151',
        lineHeight: 24,
        marginBottom: 24,
    },
    relatedSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    relatedTopicItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    relatedTopicText: {
        fontSize: 16,
        color: '#1F2937',
    },
});

export default AdminHelpScreen;