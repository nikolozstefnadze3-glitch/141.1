import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import { User, AuthState } from '@/types';

// Mock admin credentials
const ADMIN_USERNAME = 'admin_admin';
const ADMIN_PASSWORD = 'admin1234';

export const [AuthContext, useAuth] = createContextHook(() => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    // Check if user is already logged in
    const loadUser = async () => {
      try {
        const userJson = await AsyncStorage.getItem('user');
        if (userJson) {
          const user = JSON.parse(userJson);
          setState({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } else {
          setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      } catch (error) {
        console.error('Error loading user from storage:', error);
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    };

    loadUser();
  }, []);

  const register = async (name: string, email: string, password: string) => {
    try {
      // In a real app, you would make an API call to register the user
      // For this demo, we'll just create a user object and store it
      const newUser: User = {
        id: Date.now().toString(),
        name,
        email,
        isAdmin: false,
      };

      // Store user credentials (in a real app, you would not store passwords like this)
      await AsyncStorage.setItem(`credentials_${email}`, password);
      await AsyncStorage.setItem('user', JSON.stringify(newUser));

      setState({
        user: newUser,
        isAuthenticated: true,
        isLoading: false,
      });

      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'Registration failed' };
    }
  };

  const login = async (email: string, password: string) => {
    try {
      // Check if it's the admin login
      if (email === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        const adminUser: User = {
          id: 'admin',
          name: 'Administrator',
          email: 'admin@example.com',
          isAdmin: true,
        };

        await AsyncStorage.setItem('user', JSON.stringify(adminUser));
        
        setState({
          user: adminUser,
          isAuthenticated: true,
          isLoading: false,
        });
        
        return { success: true, isAdmin: true };
      }

      // For regular users
      const storedPassword = await AsyncStorage.getItem(`credentials_${email}`);
      
      if (storedPassword === password) {
        // In a real app, you would fetch the user profile from an API
        const userJson = await AsyncStorage.getItem(`user_${email}`);
        let user: User;
        
        if (userJson) {
          user = JSON.parse(userJson);
        } else {
          // If we don't have a stored user profile, create a basic one
          user = {
            id: Date.now().toString(),
            name: email.split('@')[0], // Use part of email as name
            email,
            isAdmin: false,
          };
          await AsyncStorage.setItem(`user_${email}`, JSON.stringify(user));
        }
        
        await AsyncStorage.setItem('user', JSON.stringify(user));
        
        setState({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
        
        return { success: true, isAdmin: false };
      } else {
        return { success: false, error: 'Invalid credentials' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed' };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: 'Logout failed' };
    }
  };

  return {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    register,
    login,
    logout,
  };
});