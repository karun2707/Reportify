import { ThemedText } from '@/components/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import COLORS from '../../constants/Colors';

const LibraryPage = () => {
  const [books, setBooks] = useState([]);
  const [ebooks, setEbooks] = useState([]);
  const [journals, setJournals] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('books');
  const [showBookModal, setShowBookModal] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [reservationData, setReservationData] = useState({
    pickupDate: new Date(),
    returnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
    notes: ''
  });

  // Mock data for books
  const mockBooks = [
    {
      id: '1',
      title: 'Introduction to Algorithms',
      author: 'Thomas H. Cormen',
      isbn: '978-0262033848',
      category: 'Computer Science',
      availability: 'available',
      copies: 5,
      availableCopies: 3,
      location: 'Section A, Shelf 3',
      description: 'A comprehensive textbook covering algorithms and data structures.',
      publisher: 'MIT Press',
      publishedYear: 2009,
      pages: 1312,
      deweyDecimal: '005.1',
      image: 'https://example.com/book-cover-1.jpg',
      rating: 4.5,
      reviews: 128
    },
    {
      id: '2',
      title: 'Calculus: Early Transcendentals',
      author: 'James Stewart',
      isbn: '978-1285741550',
      category: 'Mathematics',
      availability: 'limited',
      copies: 8,
      availableCopies: 1,
      location: 'Section B, Shelf 1',
      description: 'Comprehensive calculus textbook covering early transcendental functions.',
      publisher: 'Cengage Learning',
      publishedYear: 2015,
      pages: 1368,
      deweyDecimal: '515',
      image: 'https://example.com/book-cover-2.jpg',
      rating: 4.2,
      reviews: 89
    },
    {
      id: '3',
      title: 'Principles of Physics',
      author: 'Raymond A. Serway',
      isbn: '978-1133104261',
      category: 'Physics',
      availability: 'available',
      copies: 6,
      availableCopies: 4,
      location: 'Section C, Shelf 2',
      description: 'Fundamental principles of physics with applications to real-world phenomena.',
      publisher: 'Cengage Learning',
      publishedYear: 2012,
      pages: 1200,
      deweyDecimal: '530',
      image: 'https://example.com/book-cover-3.jpg',
      rating: 4.3,
      reviews: 156
    },
    {
      id: '4',
      title: 'Organic Chemistry',
      author: 'Paula Yurkanis Bruice',
      isbn: '978-0321803221',
      category: 'Chemistry',
      availability: 'unavailable',
      copies: 3,
      availableCopies: 0,
      location: 'Section D, Shelf 4',
      description: 'Understanding organic chemistry through an atoms-first approach.',
      publisher: 'Pearson',
      publishedYear: 2013,
      pages: 928,
      deweyDecimal: '547',
      image: 'https://example.com/book-cover-4.jpg',
      rating: 4.1,
      reviews: 74
    },
    {
      id: '5',
      title: 'Campbell Biology',
      author: 'Lisa A. Urry',
      isbn: '978-0134093413',
      category: 'Biology',
      availability: 'available',
      copies: 7,
      availableCopies: 2,
      location: 'Section E, Shelf 1',
      description: 'Leading biology textbook with emphasis on scientific inquiry.',
      publisher: 'Pearson',
      publishedYear: 2016,
      pages: 1392,
      deweyDecimal: '570',
      image: 'https://example.com/book-cover-5.jpg',
      rating: 4.4,
      reviews: 203
    }
  ];

  // Mock data for ebooks
  const mockEbooks = [
    {
      id: 'e1',
      title: 'Digital Signal Processing',
      author: 'John Proakis',
      isbn: '978-0131988422',
      category: 'Electrical Engineering',
      availability: 'available',
      description: 'Comprehensive coverage of digital signal processing concepts.',
      publisher: 'Pearson',
      publishedYear: 2006,
      pages: 1000,
      url: 'https://example.com/ebook-dsp',
      fileSize: '15.2 MB',
      format: 'PDF',
      rating: 4.6,
      reviews: 45
    },
    {
      id: 'e2',
      title: 'Machine Learning: A Probabilistic Perspective',
      author: 'Kevin P. Murphy',
      isbn: '978-0262018029',
      category: 'Artificial Intelligence',
      availability: 'available',
      description: 'Comprehensive textbook on machine learning from a probabilistic perspective.',
      publisher: 'MIT Press',
      publishedYear: 2012,
      pages: 1104,
      url: 'https://example.com/ebook-ml',
      fileSize: '42.8 MB',
      format: 'EPUB',
      rating: 4.7,
      reviews: 87
    }
  ];

  // Mock data for journals
  const mockJournals = [
    {
      id: 'j1',
      title: 'Nature Communications',
      issn: '2041-1723',
      category: 'Multidisciplinary',
      availability: 'available',
      description: 'Open access journal covering all areas of the natural sciences.',
      publisher: 'Nature Publishing Group',
      frequency: 'Weekly',
      impactFactor: 17.694,
      url: 'https://nature.com/ncomms',
      rating: 4.9,
      reviews: 234
    },
    {
      id: 'j2',
      title: 'Journal of Chemical Education',
      issn: '0021-9584',
      category: 'Chemistry Education',
      availability: 'available',
      description: 'Publication for chemical educators worldwide.',
      publisher: 'American Chemical Society',
      frequency: 'Monthly',
      impactFactor: 1.485,
      url: 'https://pubs.acs.org/journal/jceda8',
      rating: 4.2,
      reviews: 56
    }
  ];

  // Mock data for reservations
  const mockReservations = [
    {
      id: 'r1',
      bookId: '4',
      bookTitle: 'Organic Chemistry',
      author: 'Paula Yurkanis Bruice',
      reservationDate: new Date('2024-01-10'),
      pickupDate: new Date('2024-01-12'),
      returnDate: new Date('2024-01-26'),
      status: 'reserved',
      fine: 0
    }
  ];

  useEffect(() => {
    loadLibraryData();
  }, []);

  useEffect(() => {
    filterData();
  }, [activeTab, filterCategory, filterAvailability, searchQuery]);

  const loadLibraryData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setBooks(mockBooks);
      setEbooks(mockEbooks);
      setJournals(mockJournals);
      setReservations(mockReservations);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLibraryData();
    setRefreshing(false);
  };

  const filterData = () => {
    // Filtering is handled by the active tab and filters
  };

  const reserveBook = async () => {
    if (!reservationData.pickupDate || !reservationData.returnDate) {
      Alert.alert('Error', 'Please select pickup and return dates');
      return;
    }

    const reservation = {
      id: `r${reservations.length + 1}`,
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      author: selectedBook.author,
      reservationDate: new Date(),
      pickupDate: reservationData.pickupDate,
      returnDate: reservationData.returnDate,
      status: 'reserved',
      fine: 0
    };

    setReservations([...reservations, reservation]);
    setShowReservationModal(false);
    setReservationData({
      pickupDate: new Date(),
      returnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      notes: ''
    });
    
    // Update book availability
    setBooks(books.map(book => 
      book.id === selectedBook.id 
        ? { ...book, availableCopies: book.availableCopies - 1 } 
        : book
    ));

    Alert.alert('Success', 'Book reserved successfully!');
  };

  const cancelReservation = (reservationId) => {
    Alert.alert(
      'Confirm Cancel',
      'Are you sure you want to cancel this reservation?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Cancel Reservation', 
          style: 'destructive',
          onPress: () => {
            const reservation = reservations.find(r => r.id === reservationId);
            if (reservation) {
              // Update book availability
              setBooks(books.map(book => 
                book.id === reservation.bookId 
                  ? { ...book, availableCopies: book.availableCopies + 1 } 
                  : book
              ));
              
              setReservations(reservations.filter(r => r.id !== reservationId));
              Alert.alert('Success', 'Reservation cancelled successfully');
            }
          }
        }
      ]
    );
  };

  const getDataByTab = () => {
    switch (activeTab) {
      case 'books':
        return books;
      case 'ebooks':
        return ebooks;
      case 'journals':
        return journals;
      case 'reservations':
        return reservations;
      default:
        return [];
    }
  };

  const getCardComponent = (item) => {
    switch (activeTab) {
      case 'books':
        return <BookCard item={item} />;
      case 'ebooks':
        return <EbookCard item={item} />;
      case 'journals':
        return <JournalCard item={item} />;
      case 'reservations':
        return <ReservationCard item={item} />;
      default:
        return null;
    }
  };

  const BookCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.bookCard}
      onPress={() => {
        setSelectedBook(item);
        setShowBookModal(true);
      }}
    >
      <View style={styles.bookImagePlaceholder}>
        <Ionicons name="book-outline" size={48} color={COLORS.primary} />
      </View>
      
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <Text style={styles.bookAuthor}>by {item.author}</Text>
        
        <View style={styles.bookMeta}>
          <Text style={styles.bookCategory}>{item.category}</Text>
          <Text style={styles.bookYear}>{item.publishedYear}</Text>
        </View>
        
        <View style={styles.availabilitySection}>
          <View style={[
            styles.availabilityBadge, 
            { backgroundColor: 
              item.availableCopies > 2 ? COLORS.green600 : 
              item.availableCopies > 0 ? COLORS.orange600 : COLORS.red600 
            }
          ]}>
            <Text style={styles.availabilityText}>
              {item.availableCopies > 0 ? `${item.availableCopies} available` : 'Unavailable'}
            </Text>
          </View>
          
          <Text style={styles.locationText}>{item.location}</Text>
        </View>
        
        <View style={styles.ratingSection}>
          <Ionicons name="star" size={14} color={COLORS.gold || COLORS.orange600} />
          <Text style={styles.ratingText}>{item.rating} ({item.reviews} reviews)</Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => {
          setSelectedBook(item);
          if (item.availableCopies > 0) {
            setShowReservationModal(true);
          } else {
            Alert.alert('Unavailable', 'This book is currently unavailable for reservation.');
          }
        }}
      >
        <Ionicons name="reader-outline" size={20} color={COLORS.white} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const EbookCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.ebookCard}
      onPress={() => {
        setSelectedBook(item);
        setShowBookModal(true);
      }}
    >
      <View style={styles.ebookIcon}>
        <Ionicons name="book-outline" size={32} color={COLORS.primary} />
      </View>
      
      <View style={styles.ebookInfo}>
        <Text style={styles.ebookTitle}>{item.title}</Text>
        <Text style={styles.ebookAuthor}>by {item.author}</Text>
        
        <View style={styles.ebookMeta}>
          <Text style={styles.ebookCategory}>{item.category}</Text>
          <Text style={styles.ebookYear}>{item.publishedYear}</Text>
        </View>
        
        <View style={styles.ebookDetails}>
          <Text style={styles.ebookFormat}>{item.format}</Text>
          <Text style={styles.ebookSize}>{item.fileSize}</Text>
        </View>
        
        <View style={styles.ratingSection}>
          <Ionicons name="star" size={14} color={COLORS.gold || COLORS.orange600} />
          <Text style={styles.ratingText}>{item.rating} ({item.reviews} reviews)</Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => Alert.alert('Download', `Downloading ${item.title}`)}
      >
        <Ionicons name="download-outline" size={20} color={COLORS.white} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const JournalCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.journalCard}
      onPress={() => {
        setSelectedBook(item);
        setShowBookModal(true);
      }}
    >
      <View style={styles.journalIcon}>
        <Ionicons name="newspaper-outline" size={32} color={COLORS.primary} />
      </View>
      
      <View style={styles.journalInfo}>
        <Text style={styles.journalTitle}>{item.title}</Text>
        <Text style={styles.journalISSN}>{item.issn}</Text>
        
        <View style={styles.journalMeta}>
          <Text style={styles.journalCategory}>{item.category}</Text>
          <Text style={styles.journalPublisher}>{item.publisher}</Text>
        </View>
        
        <View style={styles.journalDetails}>
          <Text style={styles.journalFrequency}>{item.frequency}</Text>
          <Text style={styles.journalImpact}>IF: {item.impactFactor}</Text>
        </View>
        
        <View style={styles.ratingSection}>
          <Ionicons name="star" size={14} color={COLORS.gold || COLORS.orange600} />
          <Text style={styles.ratingText}>{item.rating} ({item.reviews} reviews)</Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => Alert.alert('Access', `Accessing ${item.title}`)}
      >
        <Ionicons name="link-outline" size={20} color={COLORS.white} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const ReservationCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.reservationCard}
      onPress={() => {
        setSelectedBook(books.find(b => b.id === item.bookId) || item);
        setShowBookModal(true);
      }}
    >
      <View style={styles.reservationIcon}>
        <Ionicons name="document-text-outline" size={32} color={COLORS.primary} />
      </View>
      
      <View style={styles.reservationInfo}>
        <Text style={styles.reservationTitle}>{item.bookTitle}</Text>
        <Text style={styles.reservationAuthor}>by {item.author}</Text>
        
        <View style={styles.reservationDates}>
          <Text style={styles.reservationDate}>Pickup: {item.pickupDate.toLocaleDateString()}</Text>
          <Text style={styles.reservationDate}>Return: {item.returnDate.toLocaleDateString()}</Text>
        </View>
        
        <View style={styles.reservationStatus}>
          <Text style={[
            styles.statusText,
            { color: 
              item.status === 'reserved' ? COLORS.blue600 :
              item.status === 'overdue' ? COLORS.red600 : COLORS.green600
            }
          ]}>
            {item.status}
          </Text>
          
          {item.fine > 0 && (
            <Text style={styles.fineText}>Fine: ${item.fine}</Text>
          )}
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => cancelReservation(item.id)}
      >
        <Ionicons name="close-outline" size={20} color={COLORS.white} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <ThemedText>Loading library resources...</ThemedText>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Digital Library</Text>
        <Text style={styles.headerSubtitle}>Access books, journals, and research materials</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="book-outline" size={24} color={COLORS.blue600} />
          <View>
            <Text style={styles.statValue}>{books.length}</Text>
            <Text style={styles.statLabel}>Books</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="book-outline" size={24} color={COLORS.green600} />
          <View>
            <Text style={styles.statValue}>{ebooks.length}</Text>
            <Text style={styles.statLabel}>E-books</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="newspaper-outline" size={24} color={COLORS.orange600} />
          <View>
            <Text style={styles.statValue}>{journals.length}</Text>
            <Text style={styles.statLabel}>Journals</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="document-text-outline" size={24} color={COLORS.purple600} />
          <View>
            <Text style={styles.statValue}>{reservations.length}</Text>
            <Text style={styles.statLabel}>Reservations</Text>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {[
          { key: 'books', label: 'Books', icon: 'book-outline' },
          { key: 'ebooks', label: 'E-books', icon: 'book-outline' },
          { key: 'journals', label: 'Journals', icon: 'newspaper-outline' },
          { key: 'reservations', label: 'My Reservations', icon: 'document-text-outline' }
        ].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tabButton,
              activeTab === tab.key && styles.activeTabButton
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons 
              name={tab.icon} 
              size={16} 
              color={activeTab === tab.key ? COLORS.white : COLORS.gray600} 
            />
            <Text style={[
              styles.tabText,
              activeTab === tab.key && styles.activeTabText
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search and Filters */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.gray600} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${activeTab}...`}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Data List */}
      <FlatList
        data={getDataByTab()}
        renderItem={({ item }) => getCardComponent(item)}
        keyExtractor={(item) => item.id}
        style={styles.dataList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="library-outline" size={48} color={COLORS.gray400} />
            <Text style={styles.emptyStateText}>No {activeTab} found</Text>
            <Text style={styles.emptyStateSubtext}>Try adjusting your search or filters</Text>
          </View>
        }
      />

      {/* Book Details Modal */}
      <Modal
        visible={showBookModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Resource Details</Text>
            <TouchableOpacity
              onPress={() => setShowBookModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedBook && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.bookDetailHeader}>
                <View style={styles.bookImagePlaceholderLarge}>
                  <Ionicons name="book-outline" size={64} color={COLORS.primary} />
                </View>
                <View style={styles.bookDetailInfo}>
                  <Text style={styles.bookDetailTitle}>{selectedBook.title}</Text>
                  <Text style={styles.bookDetailAuthor}>by {selectedBook.author}</Text>
                  <Text style={styles.bookDetailCategory}>{selectedBook.category}</Text>
                </View>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>{selectedBook.description}</Text>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Details</Text>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>ISBN:</Text>
                  <Text style={styles.detailValue}>{selectedBook.isbn || selectedBook.issn}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Publisher:</Text>
                  <Text style={styles.detailValue}>{selectedBook.publisher}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Published Year:</Text>
                  <Text style={styles.detailValue}>{selectedBook.publishedYear}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Pages:</Text>
                  <Text style={styles.detailValue}>{selectedBook.pages}</Text>
                </View>
                
                {selectedBook.location && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Location:</Text>
                    <Text style={styles.detailValue}>{selectedBook.location}</Text>
                  </View>
                )}
                
                {selectedBook.deweyDecimal && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Dewey Decimal:</Text>
                    <Text style={styles.detailValue}>{selectedBook.deweyDecimal}</Text>
                  </View>
                )}
                
                {selectedBook.format && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Format:</Text>
                    <Text style={styles.detailValue}>{selectedBook.format}</Text>
                  </View>
                )}
                
                {selectedBook.fileSize && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>File Size:</Text>
                    <Text style={styles.detailValue}>{selectedBook.fileSize}</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Availability</Text>
                
                <View style={styles.availabilityDetailRow}>
                  <Text style={styles.detailLabel}>Total Copies:</Text>
                  <Text style={styles.detailValue}>{selectedBook.copies}</Text>
                </View>
                
                <View style={styles.availabilityDetailRow}>
                  <Text style={styles.detailLabel}>Available:</Text>
                  <Text style={[
                    styles.detailValue,
                    { color: 
                      selectedBook.availableCopies > 2 ? COLORS.green600 : 
                      selectedBook.availableCopies > 0 ? COLORS.orange600 : COLORS.red600 
                    }
                  ]}>
                    {selectedBook.availableCopies}
                  </Text>
                </View>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Rating</Text>
                <View style={styles.ratingDetailSection}>
                  <Ionicons name="star" size={24} color={COLORS.gold || COLORS.orange600} />
                  <Text style={styles.ratingDetailText}>{selectedBook.rating} out of 5</Text>
                  <Text style={styles.reviewCountText}>({selectedBook.reviews} reviews)</Text>
                </View>
              </View>
              
              {activeTab !== 'reservations' && selectedBook.availableCopies > 0 && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.reserveButton]}
                  onPress={() => {
                    setShowBookModal(false);
                    setShowReservationModal(true);
                  }}
                >
                  <Ionicons name="reader-outline" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Reserve Item</Text>
                </TouchableOpacity>
              )}
              
              {activeTab !== 'reservations' && selectedBook.url && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.accessButton]}
                  onPress={() => Alert.alert('Access', `Opening ${selectedBook.title}`)}
                >
                  <Ionicons name="link-outline" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Access Resource</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Reservation Modal */}
      <Modal
        visible={showReservationModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Reserve Item</Text>
            <TouchableOpacity
              onPress={() => {
                setShowReservationModal(false);
                setReservationData({
                  pickupDate: new Date(),
                  returnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                  notes: ''
                });
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={COLORS.gray600} />
            </TouchableOpacity>
          </View>
          
          {selectedBook && (
            <ScrollView style={styles.modalContent}>
              <Text style={styles.reservationBookTitle}>
                Reserving: {selectedBook.title}
              </Text>
              
              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Reservation Details</Text>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Pickup Date</Text>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => {
                      // In a real app, you would use a date picker
                      Alert.alert('Date Picker', 'Date picker would appear here');
                    }}
                  >
                    <Text style={styles.inputPlaceholder}>
                      {reservationData.pickupDate.toLocaleDateString()}
                    </Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Return Date</Text>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => {
                      // In a real app, you would use a date picker
                      Alert.alert('Date Picker', 'Date picker would appear here');
                    }}
                  >
                    <Text style={styles.inputPlaceholder}>
                      {reservationData.returnDate.toLocaleDateString()}
                    </Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Notes (Optional)</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Any special instructions or notes..."
                    multiline
                    numberOfLines={4}
                    value={reservationData.notes}
                    onChangeText={(text) => setReservationData({...reservationData, notes: text})}
                  />
                </View>
              </View>
              
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Reservation Policy</Text>
                <Text style={styles.policyText}>
                  • Standard loan period is 2 weeks\n
                  • Renewals allowed up to 2 times\n
                  • Late returns incur daily fines\n
                  • Reservation hold period is 48 hours
                </Text>
              </View>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.confirmButton]}
                onPress={reserveBook}
              >
                <Ionicons name="checkmark-outline" size={20} color="white" />
                <Text style={styles.actionButtonText}>Confirm Reservation</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.gray600,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignItems: 'center',
    marginHorizontal: 2,
    minWidth: 80,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray600,
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray600,
    marginLeft: 8,
  },
  activeTabText: {
    color: 'white',
  },
  controlsContainer: {
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  dataList: {
    flex: 1,
  },
  bookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  ebookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  journalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  reservationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  bookImagePlaceholder: {
    width: 60,
    height: 80,
    borderRadius: 4,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ebookIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  journalIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reservationIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bookInfo: {
    flex: 1,
  },
  ebookInfo: {
    flex: 1,
  },
  journalInfo: {
    flex: 1,
  },
  reservationInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  ebookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  journalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  reservationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  ebookAuthor: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  reservationAuthor: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  bookMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ebookMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  journalMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  bookCategory: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  ebookCategory: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  journalCategory: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  bookYear: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  ebookYear: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  journalPublisher: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  availabilitySection: {
    marginBottom: 8,
  },
  availabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  availabilityText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  locationText: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  ebookDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ebookFormat: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  ebookSize: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  journalDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  journalFrequency: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  journalImpact: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  journalISSN: {
    fontSize: 12,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: COLORS.gray600,
    marginLeft: 4,
  },
  reservationDates: {
    marginBottom: 8,
  },
  reservationDate: {
    fontSize: 12,
    color: COLORS.text,
  },
  reservationStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  fineText: {
    fontSize: 12,
    color: COLORS.red600,
    fontWeight: '600',
  },
  actionButton: {
    backgroundColor: COLORS.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: COLORS.gray600,
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  bookDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  bookImagePlaceholderLarge: {
    width: 80,
    height: 100,
    borderRadius: 4,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  bookDetailInfo: {
    flex: 1,
  },
  bookDetailTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  bookDetailAuthor: {
    fontSize: 16,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  bookDetailCategory: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  infoSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  availabilityDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    width: 100,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    textAlign: 'right',
  },
  ratingDetailSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingDetailText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 8,
  },
  reviewCountText: {
    fontSize: 14,
    color: COLORS.gray600,
    marginLeft: 8,
  },
  policyText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  formSection: {
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray300,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  inputPlaceholder: {
    fontSize: 16,
    color: COLORS.gray600,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  reserveButton: {
    backgroundColor: COLORS.primary,
    marginVertical: 8,
  },
  accessButton: {
    backgroundColor: COLORS.secondary || COLORS.orange600,
    marginVertical: 8,
  },
  confirmButton: {
    backgroundColor: COLORS.green600,
    marginVertical: 8,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  reservationBookTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
});

export default LibraryPage;