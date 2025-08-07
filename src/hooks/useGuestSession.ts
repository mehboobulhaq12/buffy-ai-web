import { useState, useEffect, useCallback } from 'react';
import { ChatMessage } from '@/types/chat';

interface StoredMessage {
  id: string;
  from: 'user' | 'buffy';
  message: string;
  timestamp: string; // Store as ISO string instead of Date
  isTyping?: boolean;
  isLoaded?: boolean;
}

interface GuestSession {
  id: string;
  messages: StoredMessage[];
  messageCount: number;
  createdAt: string;
  expiresAt: string;
}

const GUEST_SESSION_KEY = 'buffy-guest-session';
const MAX_GUEST_MESSAGES = 3;
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export function useGuestSession() {
  const [guestSession, setGuestSession] = useState<GuestSession | null>(null);
  const [isGuestLimitReached, setIsGuestLimitReached] = useState(false);

  // Initialize or load existing guest session
  useEffect(() => {
    const storedSession = localStorage.getItem(GUEST_SESSION_KEY);
    
    console.log('🔍 Loading guest session from localStorage:', storedSession);
    
    if (storedSession) {
      try {
        const session: GuestSession = JSON.parse(storedSession);
        
        console.log('📝 Parsed session:', {
          id: session.id,
          messageCount: session.messageCount,
          totalMessages: session.messages?.length || 0,
          messages: session.messages?.map(msg => ({
            id: msg.id,
            from: msg.from,
            timestampType: typeof msg.timestamp,
            messageLength: msg.message?.length || 0
          })) || []
        });
        
        // Check if session has expired
        if (new Date(session.expiresAt) > new Date()) {
          // Validate and count user messages
          const validMessages = session.messages?.filter(msg => 
            msg && typeof msg === 'object' && msg.from && msg.message
          ) || [];
          
          const userMessageCount = validMessages.filter(msg => msg.from === 'user').length;
          
          console.log('✅ Session validation:', {
            originalCount: session.messageCount,
            validMessages: validMessages.length,
            userMessages: userMessageCount,
            messagesValid: validMessages.map(msg => `${msg.from}: ${msg.message.substring(0, 30)}...`)
          });
          
          const correctedSession = {
            ...session,
            messages: validMessages,
            messageCount: userMessageCount
          };
          
          setGuestSession(correctedSession);
          setIsGuestLimitReached(userMessageCount >= MAX_GUEST_MESSAGES);
          
          // Update localStorage with corrected data
          localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(correctedSession));
        } else {
          console.log('⏰ Session expired, creating new session');
          localStorage.removeItem(GUEST_SESSION_KEY);
          createNewGuestSession();
        }
      } catch (error) {
        console.error('❌ Error parsing guest session:', error);
        localStorage.removeItem(GUEST_SESSION_KEY);
        createNewGuestSession();
      }
    } else {
      console.log('🆕 No existing session, creating new one');
      createNewGuestSession();
    }
  }, []);

  const createNewGuestSession = useCallback(() => {
    const now = new Date();
    const newSession: GuestSession = {
      id: crypto.randomUUID(),
      messages: [],
      messageCount: 0,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + SESSION_DURATION).toISOString()
    };
    
    setGuestSession(newSession);
    setIsGuestLimitReached(false);
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(newSession));
  }, []);

  const addGuestMessage = useCallback((message: ChatMessage) => {
    if (!guestSession) {
      console.log('❌ No guest session available');
      return false;
    }
    
    const isUserMessage = message.from === 'user';
    
    // Calculate current user message count from actual messages
    const currentUserMessageCount = guestSession.messages.filter(msg => msg.from === 'user').length;
    const newUserMessageCount = isUserMessage ? currentUserMessageCount + 1 : currentUserMessageCount;
    
    console.log('📨 addGuestMessage:', {
      messageId: message.id,
      from: message.from,
      isUserMessage,
      currentUserMessageCount,
      newUserMessageCount,
      maxMessages: MAX_GUEST_MESSAGES,
      wouldExceedLimit: isUserMessage && newUserMessageCount > MAX_GUEST_MESSAGES,
      messagePreview: message.message.substring(0, 50) + '...'
    });
    
    // Check if adding this user message would exceed the limit
    if (isUserMessage && newUserMessageCount > MAX_GUEST_MESSAGES) {
      console.log('❌ Message would exceed limit, rejecting');
      setIsGuestLimitReached(true);
      return false;
    }

    // Remove any existing typing messages first
    const filteredMessages = guestSession.messages.filter(msg => msg.id !== 'typing');
    
    // Create a properly serializable message object with ISO timestamp
    const storedMessage: StoredMessage = {
      id: message.id,
      from: message.from,
      message: message.message,
      timestamp: message.timestamp.toISOString(), // Convert Date to ISO string
      isTyping: message.isTyping,
      isLoaded: message.isLoaded
    };
    
    const updatedSession: GuestSession = {
      ...guestSession,
      messages: [...filteredMessages, storedMessage],
      messageCount: newUserMessageCount
    };

    console.log('💾 Storing message to localStorage:', {
      messageType: isUserMessage ? 'user' : 'buffy',
      totalMessages: updatedSession.messages.length,
      userMessages: newUserMessageCount,
      storedMessage: {
        id: storedMessage.id,
        from: storedMessage.from,
        timestamp: storedMessage.timestamp,
        messageLength: storedMessage.message.length
      }
    });

    setGuestSession(updatedSession);
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(updatedSession));
    
    if (newUserMessageCount >= MAX_GUEST_MESSAGES) {
      console.log('🚫 Setting guest limit reached');
      setIsGuestLimitReached(true);
    }
    
    return true;
  }, [guestSession]);

  const getGuestMessages = useCallback((): ChatMessage[] => {
    if (!guestSession?.messages) {
      console.log('📭 No guest messages available');
      return [];
    }
    
    // Convert stored messages back to ChatMessage format
    const chatMessages = guestSession.messages.map((msg: StoredMessage): ChatMessage => ({
      id: msg.id,
      from: msg.from,
      message: msg.message,
      timestamp: new Date(msg.timestamp), // Convert ISO string back to Date
      isTyping: msg.isTyping,
      isLoaded: msg.isLoaded
    }));
    
    console.log('📬 Returning guest messages:', {
      totalMessages: chatMessages.length,
      userMessages: chatMessages.filter(msg => msg.from === 'user').length,
      buffyMessages: chatMessages.filter(msg => msg.from === 'buffy').length,
      messages: chatMessages.map(msg => `${msg.from}: ${msg.message.substring(0, 30)}...`)
    });
    
    return chatMessages;
  }, [guestSession]);

  const getRemainingMessages = useCallback(() => {
    if (!guestSession) return MAX_GUEST_MESSAGES;
    const actualUserMessageCount = guestSession.messages.filter(msg => msg.from === 'user').length;
    return Math.max(0, MAX_GUEST_MESSAGES - actualUserMessageCount);
  }, [guestSession]);

  const clearGuestSession = useCallback(() => {
    localStorage.removeItem(GUEST_SESSION_KEY);
    setGuestSession(null);
    setIsGuestLimitReached(false);
  }, []);

  const canSendMessage = useCallback(() => {
    if (!guestSession) {
      console.log('🔍 canSendMessage: No guest session');
      return false;
    }
    
    // Calculate actual user message count from messages array
    const actualUserMessageCount = guestSession.messages.filter(msg => msg.from === 'user').length;
    const canSend = actualUserMessageCount < MAX_GUEST_MESSAGES;
    
    console.log('🔍 canSendMessage check:', {
      guestSession: true,
      storedMessageCount: guestSession.messageCount,
      actualUserMessageCount,
      maxMessages: MAX_GUEST_MESSAGES,
      canSend
    });
    return canSend;
  }, [guestSession]);

  return {
    guestSession,
    isGuestLimitReached,
    addGuestMessage,
    getGuestMessages,
    getRemainingMessages,
    clearGuestSession,
    canSendMessage,
    maxMessages: MAX_GUEST_MESSAGES
  };
}