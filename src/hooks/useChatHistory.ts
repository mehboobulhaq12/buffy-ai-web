import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface ChatSession {
  id: string;
  session_name: string;
  created_at: string;
  updated_at: string;
}

export function useChatHistory() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSessions([]);
      setLoading(false);
      return;
    }

    async function fetchChatSessions() {
      try {
        console.log('📁 Fetching chat sessions for user:', user.id);
        
        const { data, error } = await supabase
          .from('chat_sessions')
          .select('*')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false });

        if (error) {
          console.error('❌ Error fetching chat sessions:', error);
          return;
        }

        console.log('✅ Chat sessions fetched:', data?.length || 0, 'sessions');
        setSessions(data || []);
      } catch (error) {
        console.error('❌ Error fetching chat sessions:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchChatSessions();
  }, [user]);

  const createSession = async (sessionName: string) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          session_name: sessionName
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating chat session:', error);
        return null;
      }

      setSessions(prev => [data, ...prev]);
      return data;
    } catch (error) {
      console.error('Error creating chat session:', error);
      return null;
    }
  };

  const refreshSessions = async () => {
    if (!user) return;
    
    try {
      console.log('🔄 Refreshing chat sessions for user:', user.id);
      
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('❌ Error refreshing chat sessions:', error);
        return;
      }

      console.log('✅ Chat sessions refreshed:', data?.length || 0, 'sessions');
      setSessions(data || []);
    } catch (error) {
      console.error('❌ Error refreshing chat sessions:', error);
    }
  };

  return { sessions, loading, createSession, refreshSessions };
}