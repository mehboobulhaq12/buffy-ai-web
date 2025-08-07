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
        // User is not authenticated, enable guest mode
        setIsGuestMode(true);
      }
    }
  }, [user, loading]);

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
