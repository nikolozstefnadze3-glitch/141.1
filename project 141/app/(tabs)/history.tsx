import React from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useRecordings } from '@/hooks/recordings-store';
import Card from '@/components/Card';
import Colors from '@/constants/colors';
import { Clock, Check, AlertCircle } from 'lucide-react-native';

export default function HistoryScreen() {
  const router = useRouter();
  const { recordings, recommendations, isLoadingRecordings } = useRecordings();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  const getRecommendationForRecording = (recordingId: string) => {
    return recommendations?.find(rec => rec.recordingId === recordingId);
  };

  const renderRecordingItem = ({ item }: { item: any }) => {
    const recommendation = getRecommendationForRecording(item.id);
    
    return (
      <TouchableOpacity
        onPress={() => router.push({
          pathname: '/recording/view',
          params: { id: item.id }
        })}
      >
        <Card style={styles.recordingCard}>
          <View style={styles.recordingHeader}>
            <View style={styles.dateContainer}>
              <Clock size={16} color={Colors.darkGray} />
              <Text style={styles.dateText}>{formatDate(item.date)}</Text>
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
                {item.reviewed ? 'Reviewed' : 'Pending Review'}
              </Text>
            </View>
          </View>
          
          <View style={styles.recordingDetails}>
            <Text style={styles.durationLabel}>Duration:</Text>
            <Text style={styles.durationValue}>{formatDuration(item.duration)}</Text>
          </View>
          
          {recommendation && (
            <View style={styles.recommendationPreview}>
              <Text style={styles.recommendationLabel}>Recommendations Available</Text>
            </View>
          )}
        </Card>
      </TouchableOpacity>
    );
  };

  if (isLoadingRecordings) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading your recordings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Recordings</Text>
        <Text style={styles.subtitle}>
          View your shower recordings and recommendations
        </Text>
      </View>
      
      {recordings && recordings.length > 0 ? (
        <FlatList
          data={recordings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())}
          renderItem={renderRecordingItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Recordings Yet</Text>
          <Text style={styles.emptyText}>
            Your recorded showers will appear here. Start recording to get personalized recommendations.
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
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: Colors.darkGray,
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
    alignItems: 'center',
    marginBottom: 12,
  },
  durationLabel: {
    fontSize: 14,
    color: Colors.darkGray,
    marginRight: 4,
  },
  durationValue: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  recommendationPreview: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    padding: 8,
    borderRadius: 8,
  },
  recommendationLabel: {
    fontSize: 14,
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