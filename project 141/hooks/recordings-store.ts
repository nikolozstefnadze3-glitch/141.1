import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Recording, Recommendation } from '@/types';
import { useAuth } from './auth-store';

export const [RecordingsContext, useRecordings] = createContextHook(() => {
  const { user } = useAuth();
  const userId = user?.id;

  // Fetch recordings
  const recordingsQuery = useQuery({
    queryKey: ['recordings', userId],
    queryFn: async () => {
      try {
        const storedRecordings = await AsyncStorage.getItem('recordings');
        const allRecordings: Recording[] = storedRecordings ? JSON.parse(storedRecordings) : [];
        
        // If admin, return all recordings, otherwise filter by userId
        return user?.isAdmin 
          ? allRecordings 
          : allRecordings.filter(recording => recording.userId === userId);
      } catch (error) {
        console.error('Error fetching recordings:', error);
        return [];
      }
    },
    enabled: !!userId,
  });

  // Fetch recommendations
  const recommendationsQuery = useQuery({
    queryKey: ['recommendations', userId],
    queryFn: async () => {
      try {
        const storedRecommendations = await AsyncStorage.getItem('recommendations');
        const allRecommendations: Recommendation[] = storedRecommendations 
          ? JSON.parse(storedRecommendations) 
          : [];
        
        // If admin, return all recommendations, otherwise filter by userId
        return user?.isAdmin 
          ? allRecommendations 
          : allRecommendations.filter(rec => rec.userId === userId);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
        return [];
      }
    },
    enabled: !!userId,
  });

  // Add recording mutation
  const addRecordingMutation = useMutation({
    mutationFn: async (newRecording: Omit<Recording, 'id'>) => {
      try {
        const storedRecordings = await AsyncStorage.getItem('recordings');
        const recordings: Recording[] = storedRecordings ? JSON.parse(storedRecordings) : [];
        
        const recordingWithId: Recording = {
          ...newRecording,
          id: Date.now().toString(),
        };
        
        const updatedRecordings = [...recordings, recordingWithId];
        await AsyncStorage.setItem('recordings', JSON.stringify(updatedRecordings));
        
        return recordingWithId;
      } catch (error) {
        console.error('Error adding recording:', error);
        throw new Error('Failed to add recording');
      }
    },
    onSuccess: () => {
      recordingsQuery.refetch();
    },
  });

  // Add recommendation mutation
  const addRecommendationMutation = useMutation({
    mutationFn: async (newRecommendation: Omit<Recommendation, 'id' | 'date'>) => {
      try {
        const storedRecommendations = await AsyncStorage.getItem('recommendations');
        const recommendations: Recommendation[] = storedRecommendations 
          ? JSON.parse(storedRecommendations) 
          : [];
        
        const recommendationWithId: Recommendation = {
          ...newRecommendation,
          id: Date.now().toString(),
          date: new Date().toISOString(),
        };
        
        const updatedRecommendations = [...recommendations, recommendationWithId];
        await AsyncStorage.setItem('recommendations', JSON.stringify(updatedRecommendations));
        
        // Mark recording as reviewed
        const storedRecordings = await AsyncStorage.getItem('recordings');
        if (storedRecordings) {
          const recordings: Recording[] = JSON.parse(storedRecordings);
          const updatedRecordings = recordings.map(recording => 
            recording.id === newRecommendation.recordingId 
              ? { ...recording, reviewed: true } 
              : recording
          );
          await AsyncStorage.setItem('recordings', JSON.stringify(updatedRecordings));
          recordingsQuery.refetch();
        }
        
        return recommendationWithId;
      } catch (error) {
        console.error('Error adding recommendation:', error);
        throw new Error('Failed to add recommendation');
      }
    },
    onSuccess: () => {
      recommendationsQuery.refetch();
    },
  });

  // Delete recording mutation
  const deleteRecordingMutation = useMutation({
    mutationFn: async (recordingId: string) => {
      try {
        const storedRecordings = await AsyncStorage.getItem('recordings');
        if (!storedRecordings) return;
        
        const recordings: Recording[] = JSON.parse(storedRecordings);
        const updatedRecordings = recordings.filter(recording => recording.id !== recordingId);
        
        await AsyncStorage.setItem('recordings', JSON.stringify(updatedRecordings));
        
        // Also delete associated recommendations
        const storedRecommendations = await AsyncStorage.getItem('recommendations');
        if (storedRecommendations) {
          const recommendations: Recommendation[] = JSON.parse(storedRecommendations);
          const updatedRecommendations = recommendations.filter(
            rec => rec.recordingId !== recordingId
          );
          await AsyncStorage.setItem('recommendations', JSON.stringify(updatedRecommendations));
          recommendationsQuery.refetch();
        }
      } catch (error) {
        console.error('Error deleting recording:', error);
        throw new Error('Failed to delete recording');
      }
    },
    onSuccess: () => {
      recordingsQuery.refetch();
    },
  });

  return {
    recordings: recordingsQuery.data || [],
    recommendations: recommendationsQuery.data || [],
    isLoadingRecordings: recordingsQuery.isLoading,
    isLoadingRecommendations: recommendationsQuery.isLoading,
    addRecording: (recording: Omit<Recording, 'id'>) => addRecordingMutation.mutate(recording),
    addRecommendation: (recommendation: Omit<Recommendation, 'id' | 'date'>) => 
      addRecommendationMutation.mutate(recommendation),
    deleteRecording: (id: string) => deleteRecordingMutation.mutate(id),
    refetchRecordings: () => recordingsQuery.refetch(),
    refetchRecommendations: () => recommendationsQuery.refetch(),
  };
});