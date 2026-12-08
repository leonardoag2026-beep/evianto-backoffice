import { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogin, useLogout, useProfile } from '../hooks/auth.hooks';
import type { BackofficeUser, LoginRequest } from '../../../api/services/auth.service';
import { setupInterceptors } from '../../../api/axiosInstance';

export interface AuthContextType {
  user: BackofficeUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = 'evianto_backoffice_user';

function getStoredUser(): BackofficeUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const stored = getStoredUser();
  const [user, setUser] = useState<BackofficeUser | null>(stored);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

  // Get profile on mount
  const { data: profileData, isLoading: isLoadingProfile, error: profileError } = useProfile();
  const { mutateAsync: loginMutation, isPending: isLoggingIn } = useLogin();
  const { mutateAsync: logoutMutation, isPending: isLoggingOutPending } = useLogout();

  // Setup 401 interceptor to auto-logout (only if previously authenticated)
  useEffect(() => {
    setupInterceptors('response', [
      (response) => response,
      (error) => {
        const wasAuthenticated = !!localStorage.getItem(STORAGE_KEY);

        if (error.response?.status === 401 && !isLoggingOut && wasAuthenticated) {
          console.log('401 Unauthorized - session expired, logging out user');
          setIsLoggingOut(true);
          setUser(null);
          localStorage.removeItem(STORAGE_KEY);
          navigate('/login');
          setTimeout(() => setIsLoggingOut(false), 100);
        }
        return Promise.reject(error);
      }
    ]);
  }, [navigate, isLoggingOut]);

  // Update user when profile data changes
  useEffect(() => {
    if (profileData) {
      setUser(profileData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profileData));
    }
  }, [profileData]);

  // Handle profile fetch error (401 means not authenticated)
  useEffect(() => {
    if (profileError) {
      const error = profileError as any;
      if (error.response?.status === 401) {
        console.log('Profile fetch failed with 401 - user not authenticated');
        setUser(null);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, [profileError]);

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await loginMutation(credentials);
      setUser(response.user);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(response.user));
      navigate('/');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    setIsLoggingOut(true);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);

    try {
      await logoutMutation();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      navigate('/login');
      setIsLoggingOut(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading: isLoadingProfile || isLoggingIn || isLoggingOutPending,
    isAuthenticated: !!user,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
