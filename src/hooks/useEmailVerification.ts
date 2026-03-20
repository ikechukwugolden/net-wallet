import { useAuth } from '@/contexts/AuthContext';

export function useEmailVerified() {
  const { user } = useAuth();
  
  // Auto-confirm mode: all authenticated users are treated as verified
  const isVerified = !!user;
  
  return {
    isVerified,
    email: user?.email || '',
  };
}
