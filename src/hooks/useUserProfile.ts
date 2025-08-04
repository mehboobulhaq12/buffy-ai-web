import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  plan: string;
}

export function useUserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    async function fetchUserProfile() {
      try {
        // Fetch user profile with plan information
        const { data, error } = await supabase
          .from('users')
          .select(`
            *,
            user_subscriptions (
              plans (name)
            )
          `)
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user profile:', error);
          return;
        }

        if (data) {
          setProfile({
            id: data.id,
            name: data.name,
            email: data.email,
            plan: data.user_subscriptions?.[0]?.plans?.name || 'Free'
          });
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchUserProfile();
  }, [user]);

  return { profile, loading };
}