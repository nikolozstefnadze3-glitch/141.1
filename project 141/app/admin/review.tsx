import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Image, 
  ActivityIndicator, 
  TextInput,
  Alert,
  TouchableOpacity
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import { useRecordings } from '@/hooks/recordings-store';
import { getAIMessage } from '@/hooks/ai-service';
import Button from '@/components/Button';
import Card from '@/components/Card';
import Colors from '@/constants/colors';
import { Calendar, Clock, User, Sparkles, Droplets, RefreshCw } from 'lucide-react-native';

export default function ReviewRecordingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { 
    recordings, 
    recommendations, 
    isLoadingRecordings, 
    isLoadingRecommendations,
    addRecommendation
  } = useRecordings();
  
  const [recording, setRecording] = useState<any>(null);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  
  const [skincareRecommendation, setSkincareRecommendation] = useState('');
  const [haircareRecommendation, setHaircareRecommendation] = useState('');

  useEffect(() => {
    // Redirect if not admin
    if (user && !user.isAdmin) {
      router.replace('/(tabs)');
      return;
    }
    if (!isLoadingRecordings && !isLoadingRecommendations && id) {
      const foundRecording = recordings.find(r => r.id === id);
      if (foundRecording) {
        setRecording(foundRecording);
        
        const foundRecommendation = recommendations.find(r => r.recordingId === id);
        if (foundRecommendation) {
          setRecommendation(foundRecommendation);
          setSkincareRecommendation(foundRecommendation.skincare);
          setHaircareRecommendation(foundRecommendation.haircare);
        }
      }
      
      setIsLoading(false);
    }
  }, [id, recordings, recommendations, isLoadingRecordings, isLoadingRecommendations, router, user]);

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

  const getUserName = (userId: string) => {
    // In a real app, you would fetch user details from a database
    return `User ${userId.substring(0, 4)}`;
  };

  const handleGenerateAIRecommendations = async () => {
    if (!recording) return;
    
    setIsGeneratingAI(true);
    
    try {
      // Generate skincare recommendation
      const skincarePrompt = `Generate a personalized skincare recommendation for someone who just recorded their shower routine. The shower lasted ${formatDuration(recording.duration)}. Focus on providing specific, actionable advice for improving their skincare routine based on common shower habits. Include product types (not specific brands) and application techniques.`;
      
      const skincare = await getAIMessage(skincarePrompt);
      setSkincareRecommendation(skincare);
      
      // Generate haircare recommendation
      const haircarePrompt = `Generate a personalized haircare recommendation for someone who just recorded their shower routine. The shower lasted ${formatDuration(recording.duration)}. Focus on providing specific, actionable advice for improving their haircare routine based on common shower habits. Include product types (not specific brands) and application techniques.`;
      
      const haircare = await getAIMessage(haircarePrompt);
      setHaircareRecommendation(haircare);
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      Alert.alert('Error', 'Failed to generate AI recommendations. Please try again.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSubmitRecommendations = async () => {
    if (!recording) return;
    
    if (!skincareRecommendation.trim() || !haircareRecommendation.trim()) {
      Alert.alert('Error', 'Please provide both skincare and haircare recommendations.');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await addRecommendation({
        userId: recording.userId,
        recordingId: recording.id,
        skincare: skincareRecommendation.trim(),
        haircare: haircareRecommendation.trim(),
      });
      
      Alert.alert(
        'Success',
        'Recommendations have been submitted successfully.',
        [{ text: 'OK', onPress: () => router.push('/admin/dashboard') }]
      );
    } catch (error) {
      console.error('Error submitting recommendations:', error);
      Alert.alert('Error', 'Failed to submit recommendations. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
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
            <User size={20} color={Colors.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>User</Text>
            <Text style={styles.infoValue}>{getUserName(recording.userId)}</Text>
          </View>
        </View>
        
        <View style={styles.divider} />
        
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

      <View style={styles.recommendationsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recommendations</Text>
          {!recommendation && (
            <TouchableOpacity
              style={styles.generateButton}
              onPress={handleGenerateAIRecommendations}
              disabled={isGeneratingAI}
            >
              <RefreshCw size={16} color={Colors.primary} />
              <Text style={styles.generateButtonText}>
                {isGeneratingAI ? 'Generating...' : 'Generate with AI'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
        
        {isGeneratingAI && (
          <View style={styles.generatingContainer}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.generatingText}>
              Generating AI recommendations...
            </Text>
          </View>
        )}
        
        <Card style={styles.recommendationInputCard}>
          <View style={styles.recommendationHeader}>
            <Droplets size={24} color={Colors.primary} />
            <Text style={styles.recommendationTitle}>Skincare</Text>
          </View>
          <TextInput
            style={styles.recommendationInput}
            placeholder="Enter skincare recommendations..."
            value={skincareRecommendation}
            onChangeText={setSkincareRecommendation}
            multiline
            numberOfLines={4}
            editable={!recommendation}
          />
        </Card>
        
        <Card style={styles.recommendationInputCard}>
          <View style={styles.recommendationHeader}>
            <Sparkles size={24} color={Colors.secondary} />
            <Text style={[styles.recommendationTitle, { color: Colors.secondary }]}>
              Haircare
            </Text>
          </View>
          <TextInput
            style={styles.recommendationInput}
            placeholder="Enter haircare recommendations..."
            value={haircareRecommendation}
            onChangeText={setHaircareRecommendation}
            multiline
            numberOfLines={4}
            editable={!recommendation}
          />
        </Card>
        
        {!recommendation && (
          <Button
            title="Submit Recommendations"
            onPress={handleSubmitRecommendations}
            loading={isSubmitting}
            disabled={isSubmitting || isGeneratingAI}
            style={styles.submitButton}
          />
        )}
      </View>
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  generateButtonText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
    marginLeft: 6,
  },
  generatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    padding: 8,
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    borderRadius: 8,
  },
  generatingText: {
    fontSize: 14,
    color: Colors.primary,
    marginLeft: 8,
  },
  recommendationInputCard: {
    marginBottom: 16,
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
  recommendationInput: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: Colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    marginTop: 16,
  },
});