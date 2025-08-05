import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  plan: string;
  profession?: string;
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
        console.log('🔍 Fetching user profile for user ID:', user.id);
        
        // Fetch user profile with plan information
        const { data, error } = await supabase
          .from('users')
          .select(`
            *,
            user_subscriptions!fk_user_subscriptions_user_id (
              status,
              plans (name)
            )
          `)
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('❌ Error fetching user profile:', error);
          
          // If user not found in users table, try to get from auth user metadata
          if (error.code === 'PGRST116') {
            console.log('📝 User not found in users table, using auth metadata');
            setProfile({
              id: user.id,
              name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
              email: user.email || '',
              plan: 'Free',
              profession: user.user_metadata?.profession
            });
          }
          return;
        }

        if (data) {
          console.log('✅ User profile fetched successfully:', data);
          setProfile({
            id: data.id,
            name: data.name,
            email: data.email,
            plan: data.user_subscriptions?.[0]?.plans?.name || 'Free',
            profession: data.profession
          });
        }
      } catch (error) {
        console.error('❌ Error fetching user profile:', error);
        
        // Fallback to auth user data
        setProfile({
          id: user.id,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          email: user.email || '',
          plan: 'Free',
          profession: user.user_metadata?.profession
        });
      } finally {
        setLoading(false);
      }
    }

    fetchUserProfile();
  }, [user]);

  return { profile, loading };
}