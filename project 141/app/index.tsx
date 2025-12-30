import { useEffect } from 'react';
import { StyleSheet, Text, View, Image, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import Button from '@/components/Button';
import Colors from '@/constants/colors';

export default function WelcomeScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      if (user?.isAdmin) {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/(tabs)');
      }
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1470259078422-826894b933aa?q=80&w=2074&auto=format&fit=crop' }}
          style={styles.logo}
          resizeMode="cover"
        />
        <Text style={styles.title}>ShowerCare</Text>
        <Text style={styles.subtitle}>
          Get personalized skincare and haircare recommendations based on your shower routine
        </Text>
        
        <View style={styles.buttonContainer}>
          <Button 
            title="Create Account" 
            onPress={() => router.push('/auth/register')}
            style={styles.button}
          />
          <Button 
            title="Sign In" 
            variant="outline"
            onPress={() => router.push('/auth/login')}
            style={styles.button}
          />
        </View>
      </View>
      
      <Text style={styles.footer}>
        Your path to better skin and hair starts here
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 24,
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.darkGray,
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  button: {
    width: '100%',
  },
  footer: {
    textAlign: 'center',
    color: Colors.mediumGray,
    marginBottom: Platform.OS === 'ios' ? 40 : 24,
    fontSize: 14,
  },
});