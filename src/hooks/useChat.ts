import { useReducer, useCallback, useState, useEffect } from 'react';
import { ChatMessage, ChatState, ChatAction } from '@/types/chat';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

// Generate session ID once per hook instance
const generateSessionId = () => crypto.randomUUID();

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  error: null,
  retryCount: 0,
  retryCountdown: 0
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
        isLoading: false,
        error: null
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'SET_RETRY_COUNT':
      return { ...state, retryCount: action.payload };
    case 'SET_RETRY_COUNTDOWN':
      return { ...state, retryCountdown: action.payload };
    case 'CLEAR_CHAT':
      return { ...initialState };
    case 'START_TYPING':
      return {
        ...state,
        messages: [...state.messages, {
          id: 'typing',
          from: 'buffy',
          message: '',
          timestamp: new Date(),
          isTyping: true
        }]
      };
    case 'STOP_TYPING':
      return {
        ...state,
        messages: state.messages.filter(msg => msg.id !== 'typing')
      };
    default:
      return state;
  }
}

const WEBHOOK_URL = 'https://n8n.srv909843.hstgr.cloud/webhook/buffy-chatbot';
const MAX_RETRIES = 3;

// Save message to database
const saveMessageToDatabase = async (message: ChatMessage, sessionId: string, userId?: string, chatSessionId?: string) => {
  if (!userId) {
    console.log('❌ No userId provided to saveMessageToDatabase');
    return null;
  }

  console.log('💾 Attempting to save message to database:', {
    messageFrom: message.from,
    messageLength: message.message.length,
    userId,
    sessionId,
    chatSessionId
  });

  try {
    // Create chat session if it doesn't exist
    let currentSessionId = chatSessionId;
    if (!currentSessionId) {
      const sessionName = `Chat ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`;
      
      console.log('🆕 Creating new chat session:', sessionName);
      
      const { data: sessionData, error: sessionError } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: userId,
          session_name: sessionName
        })
        .select()
        .single();

      if (sessionError) {
        console.error('❌ Error creating chat session:', sessionError);
        return null;
      }
      
      console.log('✅ Chat session created:', sessionData);
      currentSessionId = sessionData.id;
    }

    // Save message
    console.log('💬 Saving message to chat_messages table');
    
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        user_id: userId,
        session_id: currentSessionId,
        content: message.message,
        role: message.from,
        credits_used: message.from === 'buffy' ? 1 : 0
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error saving message:', error);
      return null;
    }

    console.log('✅ Message saved successfully:', data);
    return { messageId: data.id, sessionId: currentSessionId };
  } catch (error) {
    console.error('Error saving message to database:', error);
    return null;
  }
};

// Load existing chat session
const loadChatSession = async (sessionId: string, userId?: string) => {
  if (!userId) return [];

  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading chat session:', error);
      return [];
    }

    return data.map(msg => ({
      id: msg.id,
      from: msg.role as 'user' | 'buffy',
      message: msg.content,
      timestamp: new Date(msg.created_at),
      isLoaded: true  // Critical: Mark all loaded messages to prevent typewriter animation
    }));
  } catch (error) {
    console.error('Error loading chat session:', error);
    return [];
  }
};

export function useChat(existingSessionId?: string, isGuestMode = false, guestSession?: any) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const [sessionId, setSessionId] = useState(() => existingSessionId || generateSessionId());
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [currentChatSessionId, setCurrentChatSessionId] = useState<string | null>(null);

  // Load existing chat when sessionId changes or load guest messages 
  useEffect(() => {
    if (isGuestMode && guestSession) {
      // Always load guest messages when in guest mode
      const guestMessages = guestSession.getGuestMessages();
      console.log('🔄 Loading guest messages (useEffect):', {
        messageCount: guestMessages.length,
        currentStateMessages: state.messages.length,
        messages: guestMessages.map((msg: ChatMessage) => ({ from: msg.from, preview: msg.message.slice(0, 30) }))
      });
      
      // Only update if the messages are different
      if (JSON.stringify(guestMessages) !== JSON.stringify(state.messages)) {
        dispatch({ type: 'CLEAR_CHAT' });
        guestMessages.forEach((message: ChatMessage) => {
          console.log('📄 Loading message:', message.from, message.message.slice(0, 50));
          dispatch({ type: 'ADD_MESSAGE', payload: { ...message, isLoaded: true } });
        });
      }
    } else if (!isGuestMode && existingSessionId && user?.id) {
      loadChatSession(existingSessionId, user.id).then(messages => {
        // Clear current messages and load the existing ones
        dispatch({ type: 'CLEAR_CHAT' });
        messages.forEach(message => {
          dispatch({ type: 'ADD_MESSAGE', payload: message });
        });
        setCurrentChatSessionId(existingSessionId);
      });
    }
  }, [existingSessionId, user?.id, isGuestMode, guestSession]); // Watch entire guestSession for updates

  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return false;

    // Check guest mode limitations BEFORE creating/adding the message
    if (isGuestMode && guestSession) {
      const canSend = guestSession.canSendMessage();
      const userMsgCount = guestSession.getGuestMessages().filter((msg: ChatMessage) => msg.from === 'user').length;
      console.log('🔍 useChat sendMessage - Guest session check:', {
        canSendMessage: canSend,
        actualUserMessages: userMsgCount,
        maxMessages: 3
      });
      if (!canSend) {
        console.log('❌ Guest cannot send message - limit reached in useChat');
        return false;
      }
    }

    // Create user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      from: 'user',
      message,
      timestamp: new Date()
    };

    // Handle guest mode storage FIRST to check limit
    if (isGuestMode && guestSession) {
      console.log('🎯 useChat: About to add user message to guest session:', {
        userMessage: { from: userMessage.from, preview: userMessage.message.slice(0, 30) },
        currentGuestMessages: guestSession.getGuestMessages().length,
        currentUserMessages: guestSession.getGuestMessages().filter((msg: any) => msg.from === 'user').length
      });
      const added = guestSession.addGuestMessage(userMessage);
      console.log('🎯 useChat: Guest message add result:', {
        added,
        newGuestMessages: guestSession.getGuestMessages().length,
        newUserMessages: guestSession.getGuestMessages().filter((msg: any) => msg.from === 'user').length
      });
      if (!added) {
        console.log('❌ Guest message limit reached during add');
        return false; // Guest limit reached
      }
    }

    // Only add to display AFTER confirming it's allowed
    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });

    // Create new abort controller for this request
    const controller = new AbortController();
    setAbortController(controller);
    let sessionIdToUse = currentChatSessionId;
    
    if (!sessionIdToUse && user?.id) {
      // Create a new session immediately if we don't have one
      console.log('🆕 Creating new session for first message');
      const sessionName = `Chat ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`;
      
      const { data: sessionData, error: sessionError } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          session_name: sessionName
        })
        .select()
        .single();

      if (sessionError) {
        console.error('❌ Error creating chat session:', sessionError);
      } else {
        console.log('✅ New chat session created:', sessionData);
        sessionIdToUse = sessionData.id;
        setCurrentChatSessionId(sessionData.id);
      }
    }

    // Save user message to database (skip for guest mode)
    if (!isGuestMode) {
      console.log('💾 About to save user message, user ID:', user?.id, 'sessionId:', sessionIdToUse);
      if (user?.id && sessionIdToUse) {
        const saveResult = await saveMessageToDatabase(userMessage, sessionId, user.id, sessionIdToUse);
        console.log('💾 User message save result:', saveResult);
      } else {
        console.log('❌ No user ID or session ID available for saving message');
      }
    }

    // Start loading and typing
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'START_TYPING' });

    const attemptSend = async (retryCount: number): Promise<void> => {
      try {
        // Fetch recent messages (last 5) for context
        const recentMessages = state.messages.slice(-5).map(msg => ({
          role: msg.from === 'user' ? 'user' : 'assistant',
          content: msg.message
        }));

        // Get user profile from auth
        const userProfile = user ? {
          id: user.id,
          email: user.email,
          name: user.user_metadata?.name || user.email,
          profession: user.user_metadata?.profession,
          country: user.user_metadata?.country,
          company: user.user_metadata?.company
        } : null;

        const payload = {
          sessionId: sessionId,
          conversationSummary: "", // Will be handled by n8n summarization
          recentMessages: recentMessages,
          currentMessage: message,
          metadata: {
            userProfile: userProfile,
            timestamp: new Date().toISOString()
          }
        };

        console.log('🚀 Sending to n8n webhook:', {
          url: WEBHOOK_URL,
          payload,
          retryCount
        });

        const response = await fetch(WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        console.log('📡 n8n Response:', {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        });

        // Handle response - n8n webhooks might return different status codes
        const responseText = await response.text();
        console.log('💬 n8n Response Data:', responseText);
        
        // Check if we have actual response data or if it's an error
        if (!response.ok && !responseText) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Parse the JSON response and extract the message
        let displayMessage = "Message received. Analysis in progress...";
        try {
          const parsedResponse = JSON.parse(responseText);
          if (Array.isArray(parsedResponse) && parsedResponse[0]?.output) {
            displayMessage = parsedResponse[0].output;
          } else if (parsedResponse.output) {
            displayMessage = parsedResponse.output;
          } else {
            displayMessage = responseText;
          }
        } catch (parseError) {
          // If parsing fails, use the raw response
          displayMessage = responseText;
        }
        
        // Stop typing and add BUFFY response
        dispatch({ type: 'STOP_TYPING' });
        
        const buffyMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          from: 'buffy',
          message: displayMessage,
          timestamp: new Date()
        };
        
        dispatch({ type: 'ADD_MESSAGE', payload: buffyMessage });

        // Handle guest mode storage for BUFFY message
        if (isGuestMode && guestSession) {
          console.log('🤖 useChat: Adding Buffy message to guest storage:', {
            buffyMessage: { from: buffyMessage.from, preview: buffyMessage.message.slice(0, 30) },
            beforeAdd: {
              total: guestSession.getGuestMessages().length,
              userCount: guestSession.getGuestMessages().filter((msg: any) => msg.from === 'user').length
            }
          });
          const added = guestSession.addGuestMessage(buffyMessage);
          console.log('🤖 useChat: Buffy message add result:', {
            added,
            afterAdd: {
              total: guestSession.getGuestMessages().length,
              userCount: guestSession.getGuestMessages().filter((msg: any) => msg.from === 'user').length
            }
          });
        }

        // Save BUFFY message to database (skip for guest mode)
        if (!isGuestMode) {
          const sessionToSave = currentChatSessionId || sessionIdToUse;
          console.log('💾 About to save BUFFY message, user ID:', user?.id, 'session ID:', sessionToSave);
          if (user?.id && sessionToSave) {
            // Always use the current chat session ID for BUFFY messages
            const buffySaveResult = await saveMessageToDatabase(buffyMessage, sessionToSave, user.id, sessionToSave);
            console.log('💾 BUFFY message save result:', buffySaveResult);
          } else {
            console.log('❌ No user ID or session ID available for saving BUFFY message');
          }
        }

        dispatch({ type: 'SET_RETRY_COUNT', payload: 0 });
        setAbortController(null);

      } catch (error) {
        // Handle abort case
        if (error instanceof Error && error.name === 'AbortError') {
          dispatch({ type: 'STOP_TYPING' });
          dispatch({ type: 'SET_LOADING', payload: false });
          setAbortController(null);
          return;
        }
        
        console.error('Webhook error:', error);
        
        if (retryCount < MAX_RETRIES) {
          const nextRetry = retryCount + 1;
          const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
          
          dispatch({ type: 'SET_RETRY_COUNT', payload: nextRetry });
          
          // Show countdown
          let countdown = Math.ceil(delay / 1000);
          dispatch({ type: 'SET_RETRY_COUNTDOWN', payload: countdown });
          
          const countdownInterval = setInterval(() => {
            countdown--;
            dispatch({ type: 'SET_RETRY_COUNTDOWN', payload: countdown });
            if (countdown <= 0) {
              clearInterval(countdownInterval);
            }
          }, 1000);

          setTimeout(() => {
            attemptSend(nextRetry);
          }, delay);
        } else {
          dispatch({ type: 'STOP_TYPING' });
          dispatch({ type: 'SET_ERROR', payload: 'n8n unreachable. Try again later.' });
          dispatch({ type: 'SET_RETRY_COUNT', payload: 0 });
          
          toast({
            title: "Connection Failed",
            description: "Unable to reach BUFFY. Please try again later.",
            variant: "destructive"
          });
        }
      }
    };

    await attemptSend(state.retryCount);
    return true;
  }, [state.messages, state.retryCount, sessionId, user, currentChatSessionId, isGuestMode, guestSession]);

  const stopGeneration = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }
  }, [abortController]);

  const clearChat = useCallback(() => {
    dispatch({ type: 'CLEAR_CHAT' });
    setSessionId(generateSessionId()); // Generate new session ID on clear
    setCurrentChatSessionId(null); // Reset chat session ID
  }, []);

  const exportChat = useCallback(() => {
    const chatLog = state.messages
      .filter(msg => !msg.isTyping)
      .map(msg => `[${msg.timestamp.toLocaleTimeString()}] ${msg.from.toUpperCase()}: ${msg.message}`)
      .join('\n\n');
    
    const blob = new Blob([`BUFFY Validation Session\n${'='.repeat(50)}\n\n${chatLog}`], { 
      type: 'text/plain' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `buffy-session-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: "Chat session exported successfully."
    });
  }, [state.messages]);

  const loadChatSessionWrapper = useCallback(async (sessionId: string) => {
    if (!user?.id) return;
    
    console.log('📁 Loading chat session:', sessionId);
    const messages = await loadChatSession(sessionId, user.id);
    
    dispatch({ type: 'CLEAR_CHAT' });
    
    // Set the session ID first
    setCurrentChatSessionId(sessionId);
    setSessionId(sessionId);
    
    // Add a small delay to ensure session ID is set before adding messages
    setTimeout(() => {
      messages.forEach(message => {
        // Messages are already marked as isLoaded: true from loadChatSession function
        dispatch({ type: 'ADD_MESSAGE', payload: message });
      });
    }, 100);
  }, [user?.id]);

  // Migration function for guest to user conversion
  const migrateGuestSession = useCallback(async () => {
    if (!isGuestMode || !guestSession || !user?.id) return;

    const guestMessages = guestSession.getGuestMessages();
    if (guestMessages.length === 0) return;

    try {
      // Create a new chat session for the user
      const sessionName = `Migrated Chat ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`;
      
      const { data: sessionData, error: sessionError } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          session_name: sessionName
        })
        .select()
        .single();

      if (sessionError) {
        console.error('❌ Error creating migration session:', sessionError);
        return;
      }

      // Save all guest messages to the database
      for (const message of guestMessages) {
        await saveMessageToDatabase(message, sessionData.id, user.id, sessionData.id);
      }

      // Clear guest session from localStorage
      guestSession.clearGuestSession();
      
      // Update current session
      setCurrentChatSessionId(sessionData.id);
      setSessionId(sessionData.id);

      console.log('✅ Guest session migrated successfully to session:', sessionData.id);
      
    } catch (error) {
      console.error('❌ Error migrating guest session:', error);
    }
  }, [isGuestMode, guestSession, user?.id]);

  // Auto-migrate when user becomes authenticated
  useEffect(() => {
    if (user && isGuestMode && guestSession) {
      migrateGuestSession();
    }
  }, [user, isGuestMode, guestSession, migrateGuestSession]);

  return {
    ...state,
    sendMessage,
    clearChat,
    exportChat,
    stopGeneration,
    sessionId,
    currentChatSessionId,
    loadChatSession: loadChatSessionWrapper,
    migrateGuestSession
  };
}