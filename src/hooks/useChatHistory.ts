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
          .is('deleted_at', null)  // Only get non-deleted sessions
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

    // Set up real-time subscription for chat sessions
    const channel = supabase
      .channel('chat_sessions_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_sessions',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('📡 Real-time: New chat session created', payload.new);
          const newSession = payload.new as ChatSession;
          setSessions(prev => {
            // Check if session already exists to avoid duplicates
            if (prev.find(s => s.id === newSession.id)) {
              return prev;
            }
            return [newSession, ...prev];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_sessions',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('📡 Real-time: Chat session updated', payload.new);
          const updatedSession = payload.new as ChatSession;
          setSessions(prev => {
            const existingIndex = prev.findIndex(s => s.id === updatedSession.id);
            if (existingIndex >= 0) {
              // Update existing session
              const updated = [...prev];
              updated[existingIndex] = updatedSession;
              return updated;
            } else {
              // Add new session if it doesn't exist
              return [updatedSession, ...prev];
            }
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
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
        .is('deleted_at', null)  // Only get non-deleted sessions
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

  const deleteSession = async (sessionId: string) => {
    if (!user?.id) return;
    
    try {
      console.log('🗑️ Soft deleting chat session:', sessionId);
      
      // Soft delete the session by setting deleted_at timestamp
      const { error } = await supabase
        .from('chat_sessions')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', sessionId)
        .eq('user_id', user.id);
      
      if (error) {
        console.error('Error soft deleting session:', error);
        return;
      }
      
      // Update local state by removing the deleted session
      setSessions(prev => prev.filter(session => session.id !== sessionId));
      console.log('✅ Chat session soft deleted successfully');
    } catch (error) {
      console.error('Error in deleteSession:', error);
    }
  };

  const updateSessionName = async (sessionId: string, newName: string) => {
    if (!user?.id) return;
    
    try {
      console.log('✏️ Updating session name:', sessionId, newName);
      
      // Update the session name in database
      const { error } = await supabase
        .from('chat_sessions')
        .update({ session_name: newName, updated_at: new Date().toISOString() })
        .eq('id', sessionId)
        .eq('user_id', user.id);
      
      if (error) {
        console.error('Error updating session name:', error);
        return;
      }
      
      // Update local state
      setSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, session_name: newName, updated_at: new Date().toISOString() }
          : session
      ));
      console.log('✅ Session name updated successfully');
    } catch (error) {
      console.error('Error in updateSessionName:', error);
    }
  };

  return { sessions, loading, createSession, refreshSessions, deleteSession, updateSessionName };
}