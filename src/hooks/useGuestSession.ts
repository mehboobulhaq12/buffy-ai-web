import { useState, useEffect, useCallback } from 'react';
import { ChatMessage } from '@/types/chat';

interface GuestSession {
  id: string;
  messages: ChatMessage[];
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
    
    if (storedSession) {
      try {
        const session: GuestSession = JSON.parse(storedSession);
        
        // Check if session has expired
        if (new Date(session.expiresAt) > new Date()) {
          // Recalculate messageCount based on actual user messages
          const userMessageCount = session.messages.filter(msg => msg.from === 'user').length;
          const correctedSession = {
            ...session,
            messageCount: userMessageCount
          };
          
          console.log('🔧 Loading guest session - correcting messageCount:', {
            storedMessageCount: session.messageCount,
            actualUserMessages: userMessageCount,
            totalMessages: session.messages.length
          });
          
          setGuestSession(correctedSession);
          setIsGuestLimitReached(userMessageCount >= MAX_GUEST_MESSAGES);
          
          // Update localStorage with corrected count
          localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(correctedSession));
        } else {
          // Session expired, clean it up
          localStorage.removeItem(GUEST_SESSION_KEY);
          createNewGuestSession();
        }
      } catch (error) {
        console.error('Error parsing guest session:', error);
        localStorage.removeItem(GUEST_SESSION_KEY);
        createNewGuestSession();
      }
    } else {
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
    console.log('🔧 addGuestMessage called:', {
      hasGuestSession: !!guestSession,
      messageFrom: message.from,
      messagePreview: message.message.slice(0, 30)
    });
    
    if (!guestSession) {
      console.log('❌ No guest session available in addGuestMessage');
      return false;
    }
    
    const isUserMessage = message.from === 'user';
    
    // Calculate current user message count from actual messages
    const currentUserMessageCount = guestSession.messages.filter(msg => msg.from === 'user').length;
    const newUserMessageCount = isUserMessage ? currentUserMessageCount + 1 : currentUserMessageCount;
    
    console.log('🔍 addGuestMessage detailed check:', {
      isUserMessage,
      storedMessageCount: guestSession.messageCount,
      currentUserMessageCount,
      newUserMessageCount,
      maxMessages: MAX_GUEST_MESSAGES,
      wouldExceedLimit: isUserMessage && newUserMessageCount > MAX_GUEST_MESSAGES,
      currentMessages: guestSession.messages.map(msg => ({ from: msg.from, preview: msg.message.slice(0, 20) }))
    });
    
    // Check if adding this user message would exceed the limit
    if (isUserMessage && newUserMessageCount > MAX_GUEST_MESSAGES) {
      console.log('❌ Message would exceed limit, rejecting');
      return false;
    }

    // Remove any existing typing messages first
    const filteredMessages = guestSession.messages.filter(msg => msg.id !== 'typing');
    
    const updatedSession: GuestSession = {
      ...guestSession,
      messages: [...filteredMessages, message],
      messageCount: newUserMessageCount  // Always use actual user message count
    };

    console.log('💾 Updating guest session:', {
      oldStoredCount: guestSession.messageCount,
      newMessageCount: updatedSession.messageCount,
      messageType: isUserMessage ? 'user' : 'bot',
      totalMessages: updatedSession.messages.length,
      messageAdded: { from: message.from, id: message.id }
    });

    setGuestSession(updatedSession);
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(updatedSession));
    
    if (newUserMessageCount >= MAX_GUEST_MESSAGES) {
      console.log('🚫 Setting guest limit reached to true');
      setIsGuestLimitReached(true);
    }
    
    return true;
  }, [guestSession]);

  const getGuestMessages = useCallback(() => {
    return guestSession?.messages || [];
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