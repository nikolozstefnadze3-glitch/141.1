export interface User {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}

export interface Recording {
  id: string;
  userId: string;
  date: string;
  videoUri: string;
  duration: number;
  reviewed: boolean;
}

export interface Recommendation {
  id: string;
  userId: string;
  recordingId: string;
  date: string;
  skincare: string;
  haircare: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}