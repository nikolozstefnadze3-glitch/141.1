import React, { useState } from 'react';
import { StyleSheet, View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import Input from '@/components/Input';
import Button from '@/components/Button';
import Colors from '@/constants/colors';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const result = await login(email, password);
      if (result.success) {
        if (result.isAdmin) {
          router.replace('/admin/dashboard');
        } else {
          router.replace('/(tabs)');
        }
      } else {
        setError(result.error || 'Invalid credentials');
      }
    } catch (error) {
      setError('An unexpected error occurred');
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Sign in to access your personalized skincare and haircare recommendations
          </Text>
        </View>
        
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        
        <View style={styles.form}>
          <Input
            label="Email or Username"
            placeholder="Enter your email or username"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            testID="login-email-input"
          />
          
          <Input
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            testID="login-password-input"
          />
          
          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={isLoading}
            style={styles.button}
            testID="login-button"
          />
          
          <View style={styles.adminHint}>
            <Text style={styles.adminHintText}>
              Admin credentials: admin_admin / admin1234
            </Text>
          </View>
          
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Don&apos;t have an account?</Text>
            <Button
              title="Create Account"
              variant="outline"
              onPress={() => router.push('/auth/register')}
              style={styles.registerButton}
              testID="go-to-register-button"
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.darkGray,
    lineHeight: 24,
  },
  form: {
    width: '100%',
  },
  button: {
    marginTop: 16,
  },
  errorText: {
    color: Colors.error,
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#FFEEEE',
    borderRadius: 8,
    textAlign: 'center',
  },
  adminHint: {
    marginTop: 16,
    padding: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 8,
  },
  adminHintText: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: 'center',
  },
  registerContainer: {
    marginTop: 32,
    alignItems: 'center',
  },
  registerText: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 8,
  },
  registerButton: {
    minWidth: 120,
  },
});