import React, { useState, useRef, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Platform, 
  Alert,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useAuth } from '@/hooks/auth-store';
import { useRecordings } from '@/hooks/recordings-store';
import Colors from '@/constants/colors';
import { Camera, RefreshCw, StopCircle } from 'lucide-react-native';

export default function RecordingScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { addRecording } = useRecordings();
  const [permission, requestPermission] = useCameraPermissions();
  
  const [recording, setRecording] = useState(false);
  const [facing, setFacing] = useState<CameraType>('front');
  const [timer, setTimer] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const cameraRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (recording) {
      timerRef.current = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [recording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const startRecording = async () => {
    if (!cameraRef.current) return;
    
    setRecording(true);
    setTimer(0);
    
    // In a real app, you would implement actual video recording here
    // For this demo, we'll simulate recording
    console.log('Started recording');
  };

  const stopRecording = async () => {
    if (!cameraRef.current || !recording) return;
    
    setRecording(false);
    setIsProcessing(true);
    
    try {
      // In a real app, you would stop the actual recording and get the video URI
      // For this demo, we'll simulate a video URI
      const videoUri = `file:///mock/video_${Date.now()}.mp4`;
      
      console.log('Stopped recording, video URI:', videoUri);
      
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Add recording to storage
      if (user) {
        await addRecording({
          userId: user.id,
          date: new Date().toISOString(),
          videoUri,
          duration: timer,
          reviewed: false,
        });
      }
      
      Alert.alert(
        'Recording Saved',
        'Your shower recording has been saved and will be reviewed for personalized recommendations.',
        [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
      );
    } catch (error) {
      console.error('Error saving recording:', error);
      Alert.alert('Error', 'Failed to save recording. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Camera size={64} color={Colors.primary} />
        <Text style={styles.permissionTitle}>Camera Permission Required</Text>
        <Text style={styles.permissionText}>
          We need access to your camera to record your shower routine for analysis.
          Your privacy is important to us - only administrators can view your recordings.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={facing}
        ref={cameraRef}
      >
        <View style={styles.overlay}>
          <View style={styles.header}>
            <Text style={styles.timerText}>{formatTime(timer)}</Text>
            {recording && (
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>Recording</Text>
              </View>
            )}
          </View>
          
          <View style={styles.controls}>
            {!recording ? (
              <>
                <TouchableOpacity
                  style={styles.flipButton}
                  onPress={toggleCameraFacing}
                  disabled={recording || isProcessing}
                >
                  <RefreshCw size={24} color={Colors.white} />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.recordButton}
                  onPress={startRecording}
                  disabled={isProcessing}
                >
                  <View style={styles.recordButtonInner} />
                </TouchableOpacity>
                
                <View style={styles.placeholder} />
              </>
            ) : (
              <TouchableOpacity
                style={styles.stopButton}
                onPress={stopRecording}
              >
                <StopCircle size={64} color={Colors.white} fill={Colors.error} />
              </TouchableOpacity>
            )}
          </View>
        </View>
        
        {isProcessing && (
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="large" color={Colors.white} />
            <Text style={styles.processingText}>Processing recording...</Text>
          </View>
        )}
      </CameraView>
      
      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>Recording Instructions</Text>
        <Text style={styles.instructionsText}>
          1. Position your device safely away from water
        </Text>
        <Text style={styles.instructionsText}>
          2. Record your normal shower routine
        </Text>
        <Text style={styles.instructionsText}>
          3. Tap the stop button when finished
        </Text>
        <Text style={styles.privacyNote}>
          Your recording will only be viewed by administrators for providing personalized recommendations.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: 16,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? 40 : 20,
  },
  timerText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(231, 76, 60, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.white,
    marginRight: 6,
  },
  recordingText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 32,
  },
  flipButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.error,
  },
  stopButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: 48,
    height: 48,
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingText: {
    color: Colors.white,
    fontSize: 16,
    marginTop: 16,
  },
  instructions: {
    padding: 16,
    backgroundColor: Colors.white,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  instructionsText: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 8,
  },
  privacyNote: {
    fontSize: 12,
    color: Colors.darkGray,
    fontStyle: 'italic',
    marginTop: 8,
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: Colors.background,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 24,
    marginBottom: 12,
  },
  permissionText: {
    fontSize: 16,
    color: Colors.darkGray,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  permissionButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});