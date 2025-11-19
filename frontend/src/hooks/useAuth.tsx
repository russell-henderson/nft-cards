import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { getNonce, login } from '../services/api';

interface AuthContextType {
  isAuthenticated: boolean;
  walletAddress: string | undefined;
  authToken: string | null;
  login: () => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load token from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    if (storedToken) {
      setAuthToken(storedToken);
    }
  }, []);

  // Clear auth when wallet disconnects
  useEffect(() => {
    if (!isConnected) {
      setAuthToken(null);
      localStorage.removeItem('auth_token');
    }
  }, [isConnected]);

  const handleLogin = async () => {
    if (!address || !isConnected) {
      throw new Error('Wallet not connected');
    }

    setIsLoading(true);
    try {
      // Get nonce
      const { message } = await getNonce(address);

      // Sign message - wagmi v2 uses different API
      const signature = await signMessageAsync({ 
        message: message as `0x${string}` | string 
      });

      // Login with signature
      const { access_token } = await login({
        address,
        signature,
      });

      // Store token
      setAuthToken(access_token);
      localStorage.setItem('auth_token', access_token);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    localStorage.removeItem('auth_token');
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!authToken && isConnected,
        walletAddress: address,
        authToken,
        login: handleLogin,
        logout: handleLogout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

