import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BuffyApp } from '@/components/BuffyApp';
import { useAuth } from '@/hooks/useAuth';
import { useGuestSession } from '@/hooks/useGuestSession';
import { Loader2 } from 'lucide-react';

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isGuestMode, setIsGuestMode] = useState(false);
  
  // Initialize guest session for non-authenticated users
  const guestSession = useGuestSession();

  useEffect(() => {
    if (!loading) {
      if (user) {
        // User is authenticated, disable guest mode
        setIsGuestMode(false);
      } else {
        // User is not authenticated, enable guest mode (no automatic redirect)
        setIsGuestMode(true);
      }
    }
  }, [user, loading]);

  // Handle session expiry - only redirect if user was previously authenticated
  useEffect(() => {
    if (!loading && !user && !isGuestMode) {
      // Only redirect to auth if this was an authenticated session that expired
      const wasAuthenticated = localStorage.getItem('was-authenticated');
      if (wasAuthenticated) {
        localStorage.removeItem('was-authenticated');
        navigate('/auth?reason=session-expired');
      }
    }
    
    // Track authentication state
    if (user) {
      localStorage.setItem('was-authenticated', 'true');
    }
  }, [user, loading, isGuestMode, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Allow both authenticated users and guests to access BuffyApp
  return <BuffyApp isGuestMode={isGuestMode} guestSession={guestSession} />;
};

export default Index;
