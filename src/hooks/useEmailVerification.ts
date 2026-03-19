import { useAuth } from '@/contexts/AuthContext';

export function useEmailVerified() {
  const { user } = useAuth();
  
  // Check if the user's email is confirmed
  const isVerified = user?.email_confirmed_at != null;
  
  return {
    isVerified,
    email: user?.email || '',
  };
}
