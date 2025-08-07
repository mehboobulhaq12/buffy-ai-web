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
    if (!guestSession) return false;
    
    const isUserMessage = message.from === 'user';
    const newMessageCount = isUserMessage ? guestSession.messageCount + 1 : guestSession.messageCount;
    
    console.log('🔍 addGuestMessage:', {
      isUserMessage,
      currentMessageCount: guestSession.messageCount,
      newMessageCount,
      maxMessages: MAX_GUEST_MESSAGES,
      wouldExceedLimit: isUserMessage && newMessageCount > MAX_GUEST_MESSAGES
    });
    
    // Check if adding this user message would exceed the limit
    if (isUserMessage && newMessageCount > MAX_GUEST_MESSAGES) {
      console.log('❌ Message would exceed limit, rejecting');
      return false;
    }

    // Remove any existing typing messages first
    const filteredMessages = guestSession.messages.filter(msg => msg.id !== 'typing');
    
    const updatedSession: GuestSession = {
      ...guestSession,
      messages: [...filteredMessages, message],
      messageCount: newMessageCount  // This should preserve user message count even for bot messages
    };

    console.log('💾 Updating guest session:', {
      oldMessageCount: guestSession.messageCount,
      newMessageCount: updatedSession.messageCount,
      messageType: isUserMessage ? 'user' : 'bot'
    });

    setGuestSession(updatedSession);
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(updatedSession));
    
    if (newMessageCount >= MAX_GUEST_MESSAGES) {
      setIsGuestLimitReached(true);
    }
    
    return true;
  }, [guestSession]);

  const getGuestMessages = useCallback(() => {
    return guestSession?.messages || [];
  }, [guestSession]);

  const getRemainingMessages = useCallback(() => {
    if (!guestSession) return MAX_GUEST_MESSAGES;
    return Math.max(0, MAX_GUEST_MESSAGES - guestSession.messageCount);
  }, [guestSession]);

  const clearGuestSession = useCallback(() => {
    localStorage.removeItem(GUEST_SESSION_KEY);
    setGuestSession(null);
    setIsGuestLimitReached(false);
  }, []);

  const canSendMessage = useCallback(() => {
    const canSend = guestSession && guestSession.messageCount < MAX_GUEST_MESSAGES;
    console.log('🔍 canSendMessage check:', {
      guestSession: !!guestSession,
      messageCount: guestSession?.messageCount,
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