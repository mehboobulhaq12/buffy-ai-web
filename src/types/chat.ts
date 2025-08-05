export interface ChatMessage {
  id: string;
  from: 'user' | 'buffy';
  message: string;
  timestamp: Date;
  isTyping?: boolean;
  isLoaded?: boolean;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  retryCount: number;
  retryCountdown: number;
}

export type ChatAction = 
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_RETRY_COUNT'; payload: number }
  | { type: 'SET_RETRY_COUNTDOWN'; payload: number }
  | { type: 'CLEAR_CHAT' }
  | { type: 'START_TYPING' }
  | { type: 'STOP_TYPING' };