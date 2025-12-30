import React from 'react';
import { StyleSheet, Text, View, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import { useRecordings } from '@/hooks/recordings-store';
import Button from '@/components/Button';
import Card from '@/components/Card';
import Colors from '@/constants/colors';
import { Camera, Droplets, Sparkles } from 'lucide-react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { recordings, recommendations, isLoadingRecordings, isLoadingRecommendations } = useRecordings();

  const latestRecommendation = recommendations && recommendations.length > 0 
    ? recommendations[recommendations.length - 1] 
    : null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name || 'User'}</Text>
        <Text style={styles.subtitle}>Let&apos;s improve your skin and hair care routine</Text>
      </View>

      <Card style={styles.recordCard}>
        <View style={styles.recordCardContent}>
          <View style={styles.recordCardTextContainer}>
            <Text style={styles.recordCardTitle}>Record Your Shower</Text>
            <Text style={styles.recordCardDescription}>
              Get personalized recommendations based on your shower routine
            </Text>
          </View>
          <View style={styles.recordIconContainer}>
            <Camera size={32} color={Colors.white} />
          </View>
        </View>
        <Button 
          title="Start Recording" 
          onPress={() => router.push('/recording/create')}
          style={styles.recordButton}
        />
      </Card>

      {isLoadingRecommendations ? (
        <Card style={styles.loadingCard}>
          <Text style={styles.loadingText}>Loading recommendations...</Text>
        </Card>
      ) : latestRecommendation ? (
        <View style={styles.recommendationsSection}>
          <Text style={styles.sectionTitle}>Latest Recommendations</Text>
          <Text style={styles.recommendationDate}>
            {formatDate(latestRecommendation.date)}
          </Text>
          
          <Card style={styles.recommendationCard}>
            <View style={styles.recommendationHeader}>
              <Droplets size={24} color={Colors.primary} />
              <Text style={styles.recommendationTitle}>Skincare</Text>
            </View>
            <Text style={styles.recommendationText}>
              {latestRecommendation.skincare}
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
              {latestRecommendation.haircare}
            </Text>
          </Card>
        </View>
      ) : (
        <Card style={styles.emptyRecommendationCard}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?q=80&w=1974&auto=format&fit=crop' }}
            style={styles.emptyImage}
            resizeMode="cover"
          />
          <Text style={styles.emptyTitle}>No Recommendations Yet</Text>
          <Text style={styles.emptyText}>
            Record your first shower to get personalized skincare and haircare recommendations
          </Text>
        </Card>
      )}

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Your Stats</Text>
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>{recordings?.length || 0}</Text>
            <Text style={styles.statLabel}>Recordings</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>{recommendations?.length || 0}</Text>
            <Text style={styles.statLabel}>Recommendations</Text>
          </Card>
        </View>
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
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  recordCard: {
    backgroundColor: Colors.white,
    marginBottom: 24,
  },
  recordCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  recordCardTextContainer: {
    flex: 1,
  },
  recordCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  recordCardDescription: {
    fontSize: 14,
    color: Colors.darkGray,
    lineHeight: 20,
  },
  recordIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16,
  },
  recordButton: {
    width: '100%',
  },
  loadingCard: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  recommendationsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  recommendationDate: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 8,
  },
  recommendationCard: {
    marginBottom: 12,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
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
    lineHeight: 20,
  },
  emptyRecommendationCard: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 24,
  },
  emptyImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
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
  statsSection: {
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
    padding: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.darkGray,
  },
});