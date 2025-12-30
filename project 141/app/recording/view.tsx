import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Image, 
  ActivityIndicator 
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useRecordings } from '@/hooks/recordings-store';
import Card from '@/components/Card';
import Colors from '@/constants/colors';
import { Calendar, Clock, Droplets, Sparkles } from 'lucide-react-native';

export default function ViewRecordingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recordings, recommendations, isLoadingRecordings, isLoadingRecommendations } = useRecordings();
  
  const [recording, setRecording] = useState<any>(null);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoadingRecordings && !isLoadingRecommendations && id) {
      const foundRecording = recordings.find(r => r.id === id);
      if (foundRecording) {
        setRecording(foundRecording);
        
        const foundRecommendation = recommendations.find(r => r.recordingId === id);
        if (foundRecommendation) {
          setRecommendation(foundRecommendation);
        }
      }
      
      setIsLoading(false);
    }
  }, [id, recordings, recommendations, isLoadingRecordings, isLoadingRecommendations]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      month: 'long', 
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes} min ${remainingSeconds} sec`;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading recording details...</Text>
      </View>
    );
  }

  if (!recording) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Recording Not Found</Text>
        <Text style={styles.errorText}>
          The recording you&apos;re looking for doesn&apos;t exist or has been deleted.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.videoContainer}>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1585211969224-3e992986159d?q=80&w=2574&auto=format&fit=crop' }}
          style={styles.videoThumbnail}
          resizeMode="cover"
        />
        <View style={styles.videoOverlay}>
          <Text style={styles.videoText}>
            {recording.reviewed ? 'Recording Reviewed' : 'Pending Review'}
          </Text>
        </View>
      </View>

      <Card style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Calendar size={20} color={Colors.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Date & Time</Text>
            <Text style={styles.infoValue}>{formatDate(recording.date)}</Text>
          </View>
        </View>
        
        <View style={styles.divider} />
        
        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Clock size={20} color={Colors.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Duration</Text>
            <Text style={styles.infoValue}>{formatDuration(recording.duration)}</Text>
          </View>
        </View>
      </Card>

      {recommendation ? (
        <View style={styles.recommendationsSection}>
          <Text style={styles.sectionTitle}>AI Recommendations</Text>
          <Text style={styles.recommendationDate}>
            Based on analysis from {formatDate(recommendation.date)}
          </Text>
          
          <Card style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Droplets size={24} color={Colors.primary} />
              <Text style={styles.recommendationTitle}>Skincare</Text>
            </View>
            <Text style={styles.recommendationText}>
              {recommendation.skincare}
            </Text>
          </Card>
          
          <Card style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Sparkles size={24} color={Colors.secondary} />
              <Text style={[styles.recommendationTitle, { color: Colors.secondary }]}>
                Haircare
              </Text>
            </View>
            <Text style={styles.recommendationText}>
              {recommendation.haircare}
            </Text>
          </Card>
        </View>
      ) : (
        <Card style={styles.pendingCard}>
          <Text style={styles.pendingTitle}>
            {recording.reviewed 
              ? 'No Recommendations Available' 
              : 'Recommendations Pending'}
          </Text>
          <Text style={styles.pendingText}>
            {recording.reviewed 
              ? 'This recording has been reviewed, but no recommendations were provided.'
              : 'Your recording is being analyzed. Recommendations will be available soon.'}
          </Text>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: Colors.background,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 24,
  },
  videoContainer: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
  },
  videoThumbnail: {
    width: '100%',
    height: '100%',
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoCard: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.lightGray,
    marginVertical: 12,
  },
  recommendationsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  recommendationDate: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 12,
  },
  recommendationCard: {
    marginBottom: 12,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 22,
  },
  pendingCard: {
    alignItems: 'center',
    padding: 24,
  },
  pendingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  pendingText: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 22,
  },
});