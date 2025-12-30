import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import { useRecordings } from '@/hooks/recordings-store';
import Card from '@/components/Card';
import Colors from '@/constants/colors';
import { Clock, User, AlertCircle, Check, Trash2 } from 'lucide-react-native';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { 
    recordings, 
    recommendations, 
    isLoadingRecordings, 
    deleteRecording 
  } = useRecordings();
  
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed'>('all');

  // Redirect if not admin
  if (user && !user.isAdmin) {
    router.replace('/(tabs)');
    return null;
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFilteredRecordings = () => {
    if (!recordings) return [];
    
    switch (filter) {
      case 'pending':
        return recordings.filter(recording => !recording.reviewed);
      case 'reviewed':
        return recordings.filter(recording => recording.reviewed);
      default:
        return recordings;
    }
  };

  const getUserName = (userId: string) => {
    // In a real app, you would fetch user details from a database
    // For this demo, we'll just return a placeholder
    return `User ${userId.substring(0, 4)}`;
  };

  const handleDeleteRecording = (recordingId: string) => {
    Alert.alert(
      'Delete Recording',
      'Are you sure you want to delete this recording? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteRecording(recordingId);
          },
        },
      ],
      { cancelable: true }
    );
  };

  const renderRecordingItem = ({ item }: { item: any }) => {
    const hasRecommendation = recommendations.some(rec => rec.recordingId === item.id);
    
    return (
      <Card style={styles.recordingCard}>
        <View style={styles.recordingHeader}>
          <View style={styles.userInfo}>
            <User size={16} color={Colors.darkGray} />
            <Text style={styles.userName}>{getUserName(item.userId)}</Text>
          </View>
          <View style={[
            styles.statusContainer,
            item.reviewed ? styles.reviewedStatus : styles.pendingStatus
          ]}>
            {item.reviewed ? (
              <Check size={14} color={Colors.success} />
            ) : (
              <AlertCircle size={14} color={Colors.warning} />
            )}
            <Text style={[
              styles.statusText,
              item.reviewed ? styles.reviewedStatusText : styles.pendingStatusText
            ]}>
              {item.reviewed ? 'Reviewed' : 'Pending'}
            </Text>
          </View>
        </View>
        
        <View style={styles.recordingDetails}>
          <View style={styles.dateContainer}>
            <Clock size={16} color={Colors.darkGray} />
            <Text style={styles.dateText}>{formatDate(item.date)}</Text>
          </View>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.reviewButton}
              onPress={() => router.push({
                pathname: '/admin/review',
                params: { id: item.id }
              })}
            >
              <Text style={styles.reviewButtonText}>
                {item.reviewed ? 'View' : 'Review'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteRecording(item.id)}
            >
              <Trash2 size={16} color={Colors.error} />
            </TouchableOpacity>
          </View>
        </View>
        
        {hasRecommendation && (
          <View style={styles.recommendationBadge}>
            <Text style={styles.recommendationBadgeText}>
              Recommendation Added
            </Text>
          </View>
        )}
      </Card>
    );
  };

  if (isLoadingRecordings) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading recordings...</Text>
      </View>
    );
  }

  const filteredRecordings = getFilteredRecordings().sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <Text style={styles.subtitle}>
          Review and manage user shower recordings
        </Text>
      </View>
      
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === 'all' && styles.activeFilterButton
          ]}
          onPress={() => setFilter('all')}
        >
          <Text style={[
            styles.filterText,
            filter === 'all' && styles.activeFilterText
          ]}>
            All ({recordings.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === 'pending' && styles.activeFilterButton
          ]}
          onPress={() => setFilter('pending')}
        >
          <Text style={[
            styles.filterText,
            filter === 'pending' && styles.activeFilterText
          ]}>
            Pending ({recordings.filter(r => !r.reviewed).length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === 'reviewed' && styles.activeFilterButton
          ]}
          onPress={() => setFilter('reviewed')}
        >
          <Text style={[
            styles.filterText,
            filter === 'reviewed' && styles.activeFilterText
          ]}>
            Reviewed ({recordings.filter(r => r.reviewed).length})
          </Text>
        </TouchableOpacity>
      </View>
      
      {filteredRecordings.length > 0 ? (
        <FlatList
          data={filteredRecordings}
          renderItem={renderRecordingItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Recordings Found</Text>
          <Text style={styles.emptyText}>
            {filter === 'all' 
              ? 'There are no recordings to review at this time.'
              : filter === 'pending'
                ? 'There are no pending recordings to review.'
                : 'There are no reviewed recordings.'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: Colors.lightGray,
  },
  activeFilterButton: {
    backgroundColor: Colors.primary,
  },
  filterText: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  activeFilterText: {
    color: Colors.white,
    fontWeight: '500',
  },
  listContent: {
    paddingBottom: 24,
  },
  recordingCard: {
    marginBottom: 12,
  },
  recordingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    marginLeft: 6,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  reviewedStatus: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
  },
  pendingStatus: {
    backgroundColor: 'rgba(243, 156, 18, 0.1)',
  },
  statusText: {
    fontSize: 12,
    marginLeft: 4,
  },
  reviewedStatusText: {
    color: Colors.success,
  },
  pendingStatusText: {
    color: Colors.warning,
  },
  recordingDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: Colors.darkGray,
    marginLeft: 6,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  reviewButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 6,
  },
  recommendationBadge: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  recommendationBadgeText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.darkGray,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 20,
  },
});